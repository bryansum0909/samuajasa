import { NextFunction, Request, Response, Router } from 'express';
import { requireRole } from '../auth';
import { exec, q, q1 } from '../db';
import { genId } from '../ids';
import { getSetting, httpError, notify, STATUS_LABEL } from '../util';

const router = Router();

router.use(requireRole('technician'));

// Muat profil teknisi milik user login sekali untuk semua endpoint /tech/*.
router.use(async (req: Request, _res: Response, next: NextFunction) => {
  const profile = await q1('SELECT * FROM technician_profiles WHERE user_id = $1', [req.auth!.uid]);
  if (!profile) return next(httpError(403, 'Profil teknisi tidak ditemukan'));
  (req as any).tech = profile;
  next();
});

const techOf = (req: Request) => (req as any).tech;

// GET /tech/overview — ringkasan dashboard mitra.
router.get('/overview', async (req, res) => {
  const tech = techOf(req);
  const uid = req.auth!.uid;
  const [earn, active, openJobs, recentReviews, notifications] = await Promise.all([
    q1(
      `SELECT COALESCE(SUM(p.amount - p.commission_amount), 0)::bigint AS earnings
       FROM payments p JOIN bookings b ON b.id = p.booking_id
       WHERE b.technician_id = $1 AND p.status IN ('pending','paid')
         AND date_trunc('month', p.created_at) = date_trunc('month', now())`,
      [tech.id]
    ),
    q1(
      `SELECT COUNT(*)::int AS n FROM bookings
       WHERE technician_id = $1
         AND status IN ('requested','technician_found','accepted','scheduled','on_the_way','arrived','working')`,
      [tech.id]
    ),
    q1(
      `SELECT COUNT(*)::int AS n FROM jobs j
       WHERE j.status = 'open'
         AND j.category_id IN (
           SELECT DISTINCT s.category_id FROM technician_services ts
           JOIN services s ON s.id = ts.service_id WHERE ts.technician_id = $1)
         AND (j.area_id IS NULL OR j.area_id IN (
           SELECT area_id FROM technician_areas WHERE technician_id = $1))`,
      [tech.id]
    ),
    q('SELECT * FROM reviews WHERE technician_id = $1 ORDER BY created_at DESC LIMIT 5', [tech.id]),
    q('SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10', [uid]),
  ]);

  res.json({
    profile: tech,
    stats: {
      jobsDone: tech.jobsDone,
      rating: tech.rating,
      reviewCount: tech.reviewCount,
      earningsMonth: Number(earn?.earnings ?? 0),
      activeBookings: active?.n ?? 0,
      openJobs: openJobs?.n ?? 0,
    },
    recentReviews,
    notifications,
  });
});

// GET /tech/bookings?status= — booking milik teknisi ini.
router.get('/bookings', async (req, res) => {
  const tech = techOf(req);
  const status = req.query.status ? String(req.query.status) : null;
  const params: any[] = [tech.id];
  let where = 'b.technician_id = $1';
  if (status) {
    params.push(status);
    where += ' AND b.status = $2';
  }
  const items = await q(
    `SELECT b.*, s.name AS service_name, sa.name AS area_name
     FROM bookings b
     LEFT JOIN services s ON s.id = b.service_id
     LEFT JOIN service_areas sa ON sa.id = b.area_id
     WHERE ${where}
     ORDER BY b.created_at DESC`,
    params
  );
  res.json({ items });
});

// Urutan transisi maju status booking.
const STATUS_ORDER: Record<string, number> = {
  requested: 0,
  technician_found: 0,
  accepted: 1,
  scheduled: 2,
  on_the_way: 3,
  arrived: 4,
  working: 5,
  completed: 6,
};
const TECH_SETTABLE = ['accepted', 'scheduled', 'on_the_way', 'arrived', 'working', 'completed', 'cancelled'];

// PATCH /tech/bookings/:id/status — {status, note?}.
router.patch('/bookings/:id/status', async (req, res) => {
  const tech = techOf(req);
  const { status, note } = req.body ?? {};
  if (!status || !TECH_SETTABLE.includes(status)) throw httpError(400, 'Status tidak valid');

  const booking = await q1('SELECT * FROM bookings WHERE (id = $1 OR code = $1) AND technician_id = $2', [
    req.params.id,
    tech.id,
  ]);
  if (!booking) throw httpError(404, 'Booking tidak ditemukan');
  if (['completed', 'confirmed', 'reviewed', 'cancelled'].includes(booking.status)) {
    throw httpError(400, 'Status booking sudah final');
  }
  if (status !== 'cancelled' && STATUS_ORDER[status] <= STATUS_ORDER[booking.status]) {
    throw httpError(400, `Transisi status ${booking.status} → ${status} tidak valid`);
  }

  const updated = await q1(
    `UPDATE bookings SET status = $2, updated_at = now() WHERE id = $1 RETURNING *`,
    [booking.id, status]
  );
  await exec(
    `INSERT INTO booking_status_history (id, booking_id, status, note) VALUES ($1, $2, $3, $4)`,
    [genId('bsh'), booking.id, status, note ? String(note) : STATUS_LABEL[status]]
  );

  if (status === 'completed') {
    // Selesai: jobs_done +1 dan buat payment pending dengan komisi dari settings.
    const amount = Number(booking.finalPrice ?? booking.priceEstimate ?? 0);
    const commission = await getSetting<{ percent: number }>('commission');
    const percent = Number(commission?.percent ?? 15);
    const commissionAmount = Math.round((amount * percent) / 100);
    await exec(
      `INSERT INTO payments (id, booking_id, amount, method, status, commission_percent, commission_amount)
       VALUES ($1, $2, $3, 'cash', 'pending', $4, $5)`,
      [genId('pay'), booking.id, amount, percent, commissionAmount]
    );
    await exec('UPDATE technician_profiles SET jobs_done = jobs_done + 1 WHERE id = $1', [tech.id]);
  }

  if (booking.customerId) {
    await notify(
      booking.customerId,
      `Booking ${booking.code}: ${STATUS_LABEL[status]}`,
      note ? String(note) : '',
      `/booking/${booking.id}`
    );
  }
  res.json({ booking: updated });
});

// GET /tech/jobs — job open sesuai kategori + area teknisi, plus myQuote.
router.get('/jobs', async (req, res) => {
  const tech = techOf(req);
  const items = await q(
    `SELECT j.*, sc.name AS category_name, sa.name AS area_name,
            (SELECT COUNT(*)::int FROM quotes qt WHERE qt.job_id = j.id) AS quotes_count,
            (SELECT row_to_json(mq) FROM (
               SELECT * FROM quotes WHERE job_id = j.id AND technician_id = $1) mq) AS my_quote
     FROM jobs j
     JOIN service_categories sc ON sc.id = j.category_id
     LEFT JOIN service_areas sa ON sa.id = j.area_id
     WHERE j.status = 'open'
       AND j.category_id IN (
         SELECT DISTINCT s.category_id FROM technician_services ts
         JOIN services s ON s.id = ts.service_id WHERE ts.technician_id = $1)
       AND (j.area_id IS NULL OR j.area_id IN (
         SELECT area_id FROM technician_areas WHERE technician_id = $1))
     ORDER BY j.created_at DESC`,
    [tech.id]
  );
  res.json({ items });
});

// POST /tech/jobs/:id/quotes — kirim penawaran.
router.post('/jobs/:id/quotes', async (req, res) => {
  const tech = techOf(req);
  const b = req.body ?? {};
  const job = await q1('SELECT * FROM jobs WHERE id = $1', [req.params.id]);
  if (!job) throw httpError(404, 'Job tidak ditemukan');
  if (job.status !== 'open') throw httpError(400, 'Job sudah tidak menerima penawaran');
  const price = Number(b.price);
  if (!Number.isFinite(price) || price <= 0) throw httpError(400, 'Harga penawaran tidak valid');

  const existing = await q1('SELECT id FROM quotes WHERE job_id = $1 AND technician_id = $2', [
    job.id,
    tech.id,
  ]);
  if (existing) throw httpError(409, 'Anda sudah mengirim penawaran untuk job ini');

  const quote = await q1(
    `INSERT INTO quotes (id, job_id, technician_id, price, duration_estimate, message)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [
      genId('qte'),
      job.id,
      tech.id,
      Math.round(price),
      b.durationEstimate != null ? String(b.durationEstimate) : '',
      b.message != null ? String(b.message) : '',
    ]
  );
  if (job.customerId) {
    await notify(
      job.customerId,
      'Penawaran baru masuk',
      `${tech.businessName} mengirim penawaran untuk "${job.title}".`,
      `/jobs/${job.id}`
    );
  }
  res.status(201).json({ quote });
});

// POST /tech/availability — {available: boolean}.
router.post('/availability', async (req, res) => {
  const tech = techOf(req);
  const available = req.body?.available;
  if (typeof available !== 'boolean') throw httpError(400, 'Field available (boolean) wajib diisi');
  await exec('UPDATE technician_profiles SET available = $2 WHERE id = $1', [tech.id, available]);
  res.json({ available });
});

// GET /tech/earnings — total, bulan berjalan, dan daftar payment.
router.get('/earnings', async (req, res) => {
  const tech = techOf(req);
  const [items, totals] = await Promise.all([
    q(
      `SELECT p.*, b.code AS booking_code, b.customer_name, b.need
       FROM payments p JOIN bookings b ON b.id = p.booking_id
       WHERE b.technician_id = $1
       ORDER BY p.created_at DESC`,
      [tech.id]
    ),
    q1(
      `SELECT
         COALESCE(SUM(p.amount - p.commission_amount)
           FILTER (WHERE p.status IN ('pending','paid')), 0)::bigint AS total,
         COALESCE(SUM(p.amount - p.commission_amount)
           FILTER (WHERE p.status IN ('pending','paid')
             AND date_trunc('month', p.created_at) = date_trunc('month', now())), 0)::bigint AS month
       FROM payments p JOIN bookings b ON b.id = p.booking_id
       WHERE b.technician_id = $1`,
      [tech.id]
    ),
  ]);
  res.json({ total: Number(totals?.total ?? 0), month: Number(totals?.month ?? 0), items });
});

// PATCH /tech/profile — update profil + relasi area/layanan.
router.patch('/profile', async (req, res) => {
  const tech = techOf(req);
  const b = req.body ?? {};

  const FIELD_MAP: Record<string, string> = {
    bio: 'bio',
    specialties: 'specialties',
    startingPrice: 'starting_price',
    workHours: 'work_hours',
    emergency: 'emergency',
  };
  const sets: string[] = [];
  const params: any[] = [tech.id];
  for (const [key, col] of Object.entries(FIELD_MAP)) {
    if (b[key] !== undefined) {
      params.push(b[key]);
      sets.push(`${col} = $${params.length}`);
    }
  }
  if (sets.length) {
    await exec(`UPDATE technician_profiles SET ${sets.join(', ')} WHERE id = $1`, params);
  }
  if (Array.isArray(b.areaIds)) {
    await exec('DELETE FROM technician_areas WHERE technician_id = $1', [tech.id]);
    if (b.areaIds.length) {
      await exec(
        `INSERT INTO technician_areas (technician_id, area_id)
         SELECT $1, id FROM service_areas WHERE id = ANY($2::text[]) ON CONFLICT DO NOTHING`,
        [tech.id, b.areaIds.map(String)]
      );
    }
  }
  if (Array.isArray(b.serviceIds)) {
    await exec('DELETE FROM technician_services WHERE technician_id = $1', [tech.id]);
    if (b.serviceIds.length) {
      await exec(
        `INSERT INTO technician_services (technician_id, service_id)
         SELECT $1, id FROM services WHERE id = ANY($2::text[]) ON CONFLICT DO NOTHING`,
        [tech.id, b.serviceIds.map(String)]
      );
    }
  }

  const [profile, areas, services] = await Promise.all([
    q1('SELECT * FROM technician_profiles WHERE id = $1', [tech.id]),
    q(
      `SELECT sa.id, sa.slug, sa.name FROM technician_areas ta
       JOIN service_areas sa ON sa.id = ta.area_id
       WHERE ta.technician_id = $1 ORDER BY sa.sort`,
      [tech.id]
    ),
    q(
      `SELECT s.id, s.slug, s.name FROM technician_services ts
       JOIN services s ON s.id = ts.service_id
       WHERE ts.technician_id = $1 ORDER BY s.sort`,
      [tech.id]
    ),
  ]);
  res.json({ profile, areas, services });
});

export default router;
