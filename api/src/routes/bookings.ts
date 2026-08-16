import { Router } from 'express';
import { optionalAuth } from '../auth';
import { exec, q, q1 } from '../db';
import { genBookingCode, genId } from '../ids';
import { getSetting, haversineKm, httpError, notify, notifyAdmins, recalcTechRating } from '../util';
import { TECH_CARD_FIELDS, TECH_CARD_FROM } from './technicians';

const router = Router();

const SCHEDULE_TYPES = ['asap', 'today', 'tomorrow', 'date'];

// POST /bookings — buat booking (guest boleh, Bearer opsional).
router.post('/bookings', optionalAuth, async (req, res) => {
  const b = req.body ?? {};
  for (const f of ['customerName', 'customerPhone', 'categoryId', 'need', 'address', 'areaId', 'scheduleType']) {
    if (!b[f] || typeof b[f] !== 'string') throw httpError(400, `Field ${f} wajib diisi`);
  }
  if (!SCHEDULE_TYPES.includes(b.scheduleType)) throw httpError(400, 'scheduleType tidak valid');
  if (b.scheduleType === 'date' && !b.scheduleDate) {
    throw httpError(400, 'scheduleDate wajib diisi untuk jadwal tanggal tertentu');
  }

  const category = await q1('SELECT * FROM service_categories WHERE id = $1 OR slug = $1', [b.categoryId]);
  if (!category) throw httpError(400, 'Kategori tidak ditemukan');
  const area = await q1('SELECT * FROM service_areas WHERE id = $1 OR slug = $1', [b.areaId]);
  if (!area) throw httpError(400, 'Area layanan tidak ditemukan');

  let service: any = null;
  if (b.serviceId) {
    service = await q1('SELECT * FROM services WHERE id = $1 OR slug = $1', [b.serviceId]);
    if (!service) throw httpError(400, 'Layanan tidak ditemukan');
  }
  let technician: any = null;
  if (b.technicianId) {
    technician = await q1('SELECT * FROM technician_profiles WHERE id = $1 OR slug = $1', [b.technicianId]);
    if (!technician) throw httpError(400, 'Teknisi tidak ditemukan');
  }

  const id = genId('bkg');
  const code = await genBookingCode();
  const customerId = req.auth?.role === 'customer' ? req.auth.uid : null;

  const booking = await q1(
    `INSERT INTO bookings
       (id, code, customer_id, customer_name, customer_phone, technician_id, category_id, service_id,
        need, description, address, area_id, landmark, schedule_type, schedule_date, schedule_time,
        status, emergency, price_estimate)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'requested',$17,$18)
     RETURNING *`,
    [
      id,
      code,
      customerId,
      b.customerName,
      b.customerPhone,
      technician?.id ?? null,
      category.id,
      service?.id ?? null,
      b.need,
      b.description != null ? String(b.description) : '',
      b.address,
      area.id,
      b.landmark ?? null,
      b.scheduleType,
      b.scheduleDate ?? null,
      b.scheduleTime ?? null,
      Boolean(b.emergency),
      service?.price ?? null,
    ]
  );

  await exec(
    `INSERT INTO booking_status_history (id, booking_id, status, note)
     VALUES ($1, $2, 'requested', 'Booking dibuat')`,
    [genId('bsh'), id]
  );

  // Label foto keluhan (opsional) disimpan sebagai media booking.
  if (Array.isArray(b.photoLabels)) {
    for (const label of b.photoLabels.slice(0, 6)) {
      await exec(
        `INSERT INTO media (id, owner_id, booking_id, kind, label) VALUES ($1, $2, $3, 'photo', $4)`,
        [genId('med'), customerId, id, String(label)]
      );
    }
  }

  if (technician?.userId) {
    await notify(technician.userId, `Booking baru ${code}`, `${b.need} — ${b.address}`, '/mitra/booking');
  }
  await notifyAdmins(`Booking baru ${code}`, `${b.customerName} • ${b.need} (${area.name})`, '/admin/booking');

  res.status(201).json({ booking });
});

// GET /bookings/:id — detail booking + history + teknisi + review.
router.get('/bookings/:id', async (req, res) => {
  const booking = await q1('SELECT * FROM bookings WHERE id = $1 OR code = $1', [req.params.id]);
  if (!booking) throw httpError(404, 'Booking tidak ditemukan');
  const [history, technician, review] = await Promise.all([
    q('SELECT * FROM booking_status_history WHERE booking_id = $1 ORDER BY created_at ASC', [booking.id]),
    booking.technicianId
      ? q1(`SELECT ${TECH_CARD_FIELDS}, tp.whatsapp ${TECH_CARD_FROM} WHERE tp.id = $1`, [booking.technicianId])
      : Promise.resolve(null),
    q1('SELECT * FROM reviews WHERE booking_id = $1', [booking.id]),
  ]);
  res.json({ booking, history, technician, review });
});

// POST /bookings/:id/cancel
router.post('/bookings/:id/cancel', optionalAuth, async (req, res) => {
  const booking = await q1('SELECT * FROM bookings WHERE id = $1 OR code = $1', [req.params.id]);
  if (!booking) throw httpError(404, 'Booking tidak ditemukan');
  if (['completed', 'confirmed', 'reviewed'].includes(booking.status)) {
    throw httpError(400, 'Booking yang sudah selesai tidak bisa dibatalkan');
  }
  if (booking.status === 'cancelled') throw httpError(400, 'Booking sudah dibatalkan');

  const reason = req.body?.reason ? String(req.body.reason) : null;
  const updated = await q1(
    `UPDATE bookings SET status = 'cancelled', updated_at = now() WHERE id = $1 RETURNING *`,
    [booking.id]
  );
  await exec(
    `INSERT INTO booking_status_history (id, booking_id, status, note) VALUES ($1, $2, 'cancelled', $3)`,
    [genId('bsh'), booking.id, reason ? `Dibatalkan: ${reason}` : 'Dibatalkan customer']
  );
  if (booking.technicianId) {
    const tech = await q1('SELECT user_id FROM technician_profiles WHERE id = $1', [booking.technicianId]);
    if (tech?.userId) {
      await notify(tech.userId, `Booking ${booking.code} dibatalkan`, reason ?? '', '/mitra/booking');
    }
  }
  res.json({ booking: updated });
});

// POST /bookings/:id/review — hanya untuk booking completed/confirmed.
router.post('/bookings/:id/review', optionalAuth, async (req, res) => {
  const booking = await q1('SELECT * FROM bookings WHERE id = $1 OR code = $1', [req.params.id]);
  if (!booking) throw httpError(404, 'Booking tidak ditemukan');
  if (!['completed', 'confirmed'].includes(booking.status)) {
    throw httpError(400, 'Ulasan hanya bisa diberikan setelah pekerjaan selesai');
  }
  if (!booking.technicianId) throw httpError(400, 'Booking ini tidak memiliki teknisi');

  const b = req.body ?? {};
  const rating = Number(b.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw httpError(400, 'Rating harus 1-5');
  const sub = (v: any): number | null => {
    if (v === undefined || v === null) return null;
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1 || n > 5) throw httpError(400, 'Nilai sub-rating harus 1-5');
    return n;
  };

  const existing = await q1('SELECT id FROM reviews WHERE booking_id = $1', [booking.id]);
  if (existing) throw httpError(409, 'Booking ini sudah diulas');

  const service = booking.serviceId
    ? await q1('SELECT name FROM services WHERE id = $1', [booking.serviceId])
    : null;

  const review = await q1(
    `INSERT INTO reviews
       (id, booking_id, technician_id, customer_id, customer_name, rating,
        punctuality, quality, price_fairness, attitude, comment, service_name)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
    [
      genId('rev'),
      booking.id,
      booking.technicianId,
      booking.customerId ?? req.auth?.uid ?? null,
      booking.customerName,
      rating,
      sub(b.punctuality),
      sub(b.quality),
      sub(b.priceFairness),
      sub(b.attitude),
      b.comment != null ? String(b.comment) : '',
      service?.name ?? null,
    ]
  );

  await exec(`UPDATE bookings SET status = 'reviewed', updated_at = now() WHERE id = $1`, [booking.id]);
  await exec(
    `INSERT INTO booking_status_history (id, booking_id, status, note)
     VALUES ($1, $2, 'reviewed', 'Customer memberi ulasan')`,
    [genId('bsh'), booking.id]
  );
  await recalcTechRating(booking.technicianId);

  const tech = await q1('SELECT user_id FROM technician_profiles WHERE id = $1', [booking.technicianId]);
  if (tech?.userId) {
    await notify(
      tech.userId,
      `Ulasan baru ★${rating}`,
      `${booking.customerName} memberi ulasan untuk ${booking.code}.`,
      '/mitra'
    );
  }
  res.status(201).json({ review });
});

// POST /emergency — cari maks 3 teknisi darurat terdekat (kategori listrik).
router.post('/emergency', optionalAuth, async (req, res) => {
  const { areaId } = req.body ?? {};
  if (!areaId) throw httpError(400, 'Field areaId wajib diisi');

  const emergencySetting = await getSetting<{ enabled: boolean }>('emergency');
  if (emergencySetting && emergencySetting.enabled === false) {
    throw httpError(400, 'Layanan darurat sedang tidak tersedia');
  }

  const area = await q1('SELECT * FROM service_areas WHERE id = $1 OR slug = $1', [areaId]);
  if (!area) throw httpError(400, 'Area layanan tidak ditemukan');

  const candidates = await q(
    `SELECT ${TECH_CARD_FIELDS}, tp.whatsapp, ba.lat AS base_lat, ba.lng AS base_lng
     ${TECH_CARD_FROM}
     LEFT JOIN service_areas ba ON ba.id = tp.base_area_id
     WHERE tp.status = 'verified' AND tp.available = TRUE AND tp.emergency = TRUE
       AND EXISTS (
         SELECT 1 FROM technician_services ts JOIN services s ON s.id = ts.service_id
         WHERE ts.technician_id = tp.id
           AND s.category_id IN (SELECT id FROM service_categories WHERE slug = 'listrik'))`
  );

  const matches = candidates
    .map((t: any) => {
      const hasCoords = area.lat != null && area.lng != null && t.baseLat != null && t.baseLng != null;
      const distanceKm = hasCoords
        ? Math.round(haversineKm(area.lat, area.lng, t.baseLat, t.baseLng) * 10) / 10
        : 3; // fallback bila koordinat tidak lengkap
      const { baseLat, baseLng, ...card } = t;
      return { ...card, distanceKm, etaMin: Math.round(5 + distanceKm / 0.4) };
    })
    .sort((a: any, b2: any) => a.distanceKm - b2.distanceKm)
    .slice(0, 3);

  res.json({ matches });
});

export default router;
