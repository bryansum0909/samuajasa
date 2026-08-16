import { Router } from 'express';
import { requireRole } from '../auth';
import { exec, q, q1 } from '../db';
import { genId } from '../ids';
import { httpError, notify, recalcTechRating, uniqueSlug } from '../util';

const router = Router();

router.use(requireRole('admin'));

// GET /admin/stats — semua angka dihitung dari DB.
router.get('/stats', async (_req, res) => {
  const [counts, topServices, topAreas, topTechnicians, recentReviews, ordersByDay] = await Promise.all([
    q1(`SELECT
          (SELECT COUNT(*)::int FROM users WHERE role = 'customer') AS customers,
          (SELECT COUNT(*)::int FROM technician_profiles) AS technicians,
          (SELECT COUNT(*)::int FROM technician_profiles WHERE status = 'pending') AS tech_pending,
          (SELECT COUNT(*)::int FROM bookings) AS orders,
          (SELECT COUNT(*)::int FROM bookings WHERE created_at::date = CURRENT_DATE) AS orders_today,
          (SELECT COALESCE(SUM(amount), 0)::bigint FROM payments WHERE status = 'paid') AS revenue,
          (SELECT COALESCE(SUM(commission_amount), 0)::bigint FROM payments WHERE status = 'paid') AS commission,
          (SELECT COUNT(*)::int FROM bookings
             WHERE status IN ('requested','accepted','scheduled','on_the_way','arrived','working')) AS pending_orders,
          (SELECT COUNT(*)::int FROM bookings WHERE status IN ('completed','confirmed','reviewed')) AS completed_orders,
          (SELECT COUNT(*)::int FROM bookings WHERE status = 'cancelled') AS cancelled_orders`),
    q(`SELECT s.id, s.name, COUNT(*)::int AS count
       FROM bookings b JOIN services s ON s.id = b.service_id
       GROUP BY s.id, s.name ORDER BY count DESC, s.name LIMIT 5`),
    q(`SELECT sa.id, sa.slug, sa.name, COUNT(*)::int AS count
       FROM bookings b JOIN service_areas sa ON sa.id = b.area_id
       GROUP BY sa.id, sa.slug, sa.name ORDER BY count DESC, sa.name LIMIT 5`),
    q(`SELECT tp.id, tp.slug, tp.business_name, tp.rating, tp.review_count, tp.jobs_done
       FROM technician_profiles tp WHERE tp.status = 'verified'
       ORDER BY tp.jobs_done DESC, tp.rating DESC LIMIT 5`),
    q(`SELECT r.*, tp.business_name AS technician_name
       FROM reviews r JOIN technician_profiles tp ON tp.id = r.technician_id
       ORDER BY r.created_at DESC LIMIT 5`),
    q(`SELECT to_char(d::date, 'YYYY-MM-DD') AS date, COUNT(b.id)::int AS count
       FROM generate_series(CURRENT_DATE - INTERVAL '13 days', CURRENT_DATE, '1 day') d
       LEFT JOIN bookings b ON b.created_at::date = d::date
       GROUP BY d ORDER BY d`),
  ]);

  res.json({
    customers: counts?.customers ?? 0,
    technicians: counts?.technicians ?? 0,
    techPending: counts?.techPending ?? 0,
    orders: counts?.orders ?? 0,
    ordersToday: counts?.ordersToday ?? 0,
    revenue: Number(counts?.revenue ?? 0),
    commission: Number(counts?.commission ?? 0),
    pendingOrders: counts?.pendingOrders ?? 0,
    completedOrders: counts?.completedOrders ?? 0,
    cancelledOrders: counts?.cancelledOrders ?? 0,
    topServices,
    topAreas,
    topTechnicians,
    recentReviews,
    ordersByDay,
  });
});

// GET /admin/technicians?status=
router.get('/technicians', async (req, res) => {
  const status = req.query.status ? String(req.query.status) : null;
  const params: any[] = [];
  let where = 'TRUE';
  if (status) {
    params.push(status);
    where = 'tp.status = $1';
  }
  const items = await q(
    `SELECT tp.*, u.name AS owner_name, u.email, u.phone,
            COALESCE(u.avatar_color, '#FACC15') AS avatar_color,
            (SELECT COUNT(*)::int FROM verification_documents vd
              WHERE vd.technician_id = tp.id AND vd.status = 'pending') AS docs_pending
     FROM technician_profiles tp LEFT JOIN users u ON u.id = tp.user_id
     WHERE ${where}
     ORDER BY tp.joined_at DESC`,
    params
  );
  res.json({ items, total: items.length });
});

// GET /admin/technicians/:id — detail + dokumen + booking + review.
router.get('/technicians/:id', async (req, res) => {
  const technician = await q1(
    `SELECT tp.*, u.name AS owner_name, u.email, u.phone,
            COALESCE(u.avatar_color, '#FACC15') AS avatar_color
     FROM technician_profiles tp LEFT JOIN users u ON u.id = tp.user_id
     WHERE tp.id = $1 OR tp.slug = $1`,
    [req.params.id]
  );
  if (!technician) throw httpError(404, 'Teknisi tidak ditemukan');

  const [documents, bookings, reviews, services, areas] = await Promise.all([
    q('SELECT * FROM verification_documents WHERE technician_id = $1 ORDER BY created_at ASC', [technician.id]),
    q(
      `SELECT b.*, s.name AS service_name FROM bookings b
       LEFT JOIN services s ON s.id = b.service_id
       WHERE b.technician_id = $1 ORDER BY b.created_at DESC LIMIT 20`,
      [technician.id]
    ),
    q('SELECT * FROM reviews WHERE technician_id = $1 ORDER BY created_at DESC LIMIT 20', [technician.id]),
    q(
      `SELECT s.id, s.slug, s.name, ts.custom_price FROM technician_services ts
       JOIN services s ON s.id = ts.service_id WHERE ts.technician_id = $1 ORDER BY s.sort`,
      [technician.id]
    ),
    q(
      `SELECT sa.id, sa.slug, sa.name FROM technician_areas ta
       JOIN service_areas sa ON sa.id = ta.area_id WHERE ta.technician_id = $1 ORDER BY sa.sort`,
      [technician.id]
    ),
  ]);
  res.json({ technician, documents, bookings, reviews, services, areas });
});

// PATCH /admin/technicians/:id — {status?, verified?, featured?, plan?}.
router.patch('/technicians/:id', async (req, res) => {
  const current = await q1('SELECT * FROM technician_profiles WHERE id = $1 OR slug = $1', [req.params.id]);
  if (!current) throw httpError(404, 'Teknisi tidak ditemukan');

  const b = { ...(req.body ?? {}) };
  if (b.status !== undefined && !['pending', 'verified', 'suspended'].includes(b.status)) {
    throw httpError(400, 'Status tidak valid');
  }
  if (b.plan !== undefined && !['free', 'pro', 'premium'].includes(b.plan)) {
    throw httpError(400, 'Plan tidak valid');
  }
  // Approve tersirat: status 'verified' tanpa flag verified eksplisit → verified = true.
  if (b.status === 'verified' && b.verified === undefined) b.verified = true;

  const FIELD_MAP: Record<string, string> = {
    status: 'status',
    verified: 'verified',
    featured: 'featured',
    plan: 'plan',
  };
  const sets: string[] = [];
  const params: any[] = [current.id];
  for (const [key, col] of Object.entries(FIELD_MAP)) {
    if (b[key] !== undefined) {
      params.push(b[key]);
      sets.push(`${col} = $${params.length}`);
    }
  }
  if (!sets.length) throw httpError(400, 'Tidak ada field yang diubah');

  const technician = await q1(
    `UPDATE technician_profiles SET ${sets.join(', ')} WHERE id = $1 RETURNING *`,
    params
  );

  // Approve: dokumen pending → approved + notifikasi ke teknisi.
  if (b.status === 'verified' && current.status !== 'verified') {
    await exec(
      `UPDATE verification_documents SET status = 'approved' WHERE technician_id = $1 AND status = 'pending'`,
      [current.id]
    );
    if (current.userId) {
      await notify(
        current.userId,
        'Akun teknisi Anda terverifikasi',
        'Selamat! Profil Anda sudah tampil di listing Samua Jasa.',
        '/mitra'
      );
    }
  }
  res.json({ technician });
});

// GET /admin/bookings?status=&q=
router.get('/bookings', async (req, res) => {
  const status = req.query.status ? String(req.query.status) : null;
  const qs = req.query.q ? String(req.query.q) : null;
  const where: string[] = ['TRUE'];
  const params: any[] = [];
  const p = (v: any) => {
    params.push(v);
    return `$${params.length}`;
  };
  if (status) where.push(`b.status = ${p(status)}`);
  if (qs) {
    const x = p(`%${qs}%`);
    where.push(`(b.code ILIKE ${x} OR b.customer_name ILIKE ${x} OR b.customer_phone ILIKE ${x})`);
  }
  const items = await q(
    `SELECT b.*, tp.business_name AS technician_name, sa.name AS area_name, s.name AS service_name
     FROM bookings b
     LEFT JOIN technician_profiles tp ON tp.id = b.technician_id
     LEFT JOIN service_areas sa ON sa.id = b.area_id
     LEFT JOIN services s ON s.id = b.service_id
     WHERE ${where.join(' AND ')}
     ORDER BY b.created_at DESC LIMIT 200`,
    params
  );
  res.json({ items, total: items.length });
});

// GET /admin/reviews
router.get('/reviews', async (_req, res) => {
  const items = await q(
    `SELECT r.*, tp.business_name AS technician_name, b.code AS booking_code
     FROM reviews r
     JOIN technician_profiles tp ON tp.id = r.technician_id
     LEFT JOIN bookings b ON b.id = r.booking_id
     ORDER BY r.created_at DESC LIMIT 200`
  );
  res.json({ items });
});

// DELETE /admin/reviews/:id — hapus + re-agregat rating teknisi.
router.delete('/reviews/:id', async (req, res) => {
  const review = await q1('SELECT * FROM reviews WHERE id = $1', [req.params.id]);
  if (!review) throw httpError(404, 'Ulasan tidak ditemukan');
  await exec('DELETE FROM reviews WHERE id = $1', [review.id]);
  await recalcTechRating(review.technicianId);
  res.json({ ok: true });
});

// GET /admin/settings — map { key: value }.
router.get('/settings', async (_req, res) => {
  const rows = await exec('SELECT key, value FROM settings ORDER BY key');
  const settings: Record<string, any> = {};
  for (const r of rows.rows) settings[r.key] = r.value;
  res.json({ settings });
});

// PUT /admin/settings — {key, value} upsert.
router.put('/settings', async (req, res) => {
  const { key, value } = req.body ?? {};
  if (!key || typeof key !== 'string') throw httpError(400, 'Field key wajib diisi');
  if (value === undefined) throw httpError(400, 'Field value wajib diisi');
  await exec(
    `INSERT INTO settings (key, value) VALUES ($1, $2::jsonb)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [key, JSON.stringify(value)]
  );
  const rows = await exec('SELECT key, value FROM settings ORDER BY key');
  const settings: Record<string, any> = {};
  for (const r of rows.rows) settings[r.key] = r.value;
  res.json({ settings });
});

// POST /admin/services — layanan baru.
router.post('/services', async (req, res) => {
  const b = req.body ?? {};
  for (const f of ['categoryId', 'name', 'priceModel']) {
    if (!b[f]) throw httpError(400, `Field ${f} wajib diisi`);
  }
  if (!['fixed', 'starting', 'quote'].includes(b.priceModel)) throw httpError(400, 'priceModel tidak valid');
  const category = await q1('SELECT id FROM service_categories WHERE id = $1 OR slug = $1', [b.categoryId]);
  if (!category) throw httpError(400, 'Kategori tidak ditemukan');

  const slug = b.slug ? String(b.slug) : await uniqueSlug('services', String(b.name));
  const service = await q1(
    `INSERT INTO services (id, category_id, slug, name, description, price_model, price, unit, emergency, active, sort)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [
      genId('svc'),
      category.id,
      slug,
      String(b.name),
      b.description != null ? String(b.description) : '',
      b.priceModel,
      b.price != null ? Number(b.price) : null,
      b.unit ?? null,
      Boolean(b.emergency),
      b.active !== undefined ? Boolean(b.active) : true,
      b.sort != null ? Number(b.sort) : 100,
    ]
  );
  res.status(201).json({ service });
});

// PATCH /admin/services/:id
router.patch('/services/:id', async (req, res) => {
  const b = req.body ?? {};
  if (b.priceModel !== undefined && !['fixed', 'starting', 'quote'].includes(b.priceModel)) {
    throw httpError(400, 'priceModel tidak valid');
  }
  const FIELD_MAP: Record<string, string> = {
    name: 'name',
    slug: 'slug',
    description: 'description',
    priceModel: 'price_model',
    price: 'price',
    unit: 'unit',
    emergency: 'emergency',
    active: 'active',
    sort: 'sort',
    categoryId: 'category_id',
  };
  const sets: string[] = [];
  const params: any[] = [req.params.id];
  for (const [key, col] of Object.entries(FIELD_MAP)) {
    if (b[key] !== undefined) {
      params.push(b[key]);
      sets.push(`${col} = $${params.length}`);
    }
  }
  if (!sets.length) throw httpError(400, 'Tidak ada field yang diubah');
  const service = await q1(`UPDATE services SET ${sets.join(', ')} WHERE id = $1 RETURNING *`, params);
  if (!service) throw httpError(404, 'Layanan tidak ditemukan');
  res.json({ service });
});

// PATCH /admin/categories/:id — {active?, name?, description?}.
router.patch('/categories/:id', async (req, res) => {
  const b = req.body ?? {};
  const FIELD_MAP: Record<string, string> = {
    active: 'active',
    name: 'name',
    description: 'description',
  };
  const sets: string[] = [];
  const params: any[] = [req.params.id];
  for (const [key, col] of Object.entries(FIELD_MAP)) {
    if (b[key] !== undefined) {
      params.push(b[key]);
      sets.push(`${col} = $${params.length}`);
    }
  }
  if (!sets.length) throw httpError(400, 'Tidak ada field yang diubah');
  const category = await q1(
    `UPDATE service_categories SET ${sets.join(', ')} WHERE id = $1 OR slug = $1 RETURNING *`,
    params
  );
  if (!category) throw httpError(404, 'Kategori tidak ditemukan');
  res.json({ category });
});

// POST /admin/areas — area baru.
router.post('/areas', async (req, res) => {
  const b = req.body ?? {};
  if (!b.name) throw httpError(400, 'Field name wajib diisi');
  const slug = b.slug ? String(b.slug) : await uniqueSlug('service_areas', String(b.name));
  const area = await q1(
    `INSERT INTO service_areas (id, slug, name, city, lat, lng, active, sort)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [
      genId('area'),
      slug,
      String(b.name),
      b.city != null ? String(b.city) : 'Manado',
      b.lat != null ? Number(b.lat) : null,
      b.lng != null ? Number(b.lng) : null,
      b.active !== undefined ? Boolean(b.active) : true,
      b.sort != null ? Number(b.sort) : 100,
    ]
  );
  res.status(201).json({ area });
});

// PATCH /admin/areas/:id
router.patch('/areas/:id', async (req, res) => {
  const b = req.body ?? {};
  const FIELD_MAP: Record<string, string> = {
    slug: 'slug',
    name: 'name',
    city: 'city',
    lat: 'lat',
    lng: 'lng',
    active: 'active',
    sort: 'sort',
  };
  const sets: string[] = [];
  const params: any[] = [req.params.id];
  for (const [key, col] of Object.entries(FIELD_MAP)) {
    if (b[key] !== undefined) {
      params.push(b[key]);
      sets.push(`${col} = $${params.length}`);
    }
  }
  if (!sets.length) throw httpError(400, 'Tidak ada field yang diubah');
  const area = await q1(
    `UPDATE service_areas SET ${sets.join(', ')} WHERE id = $1 OR slug = $1 RETURNING *`,
    params
  );
  if (!area) throw httpError(404, 'Area tidak ditemukan');
  res.json({ area });
});

export default router;
