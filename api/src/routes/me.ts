import { Router } from 'express';
import { requireRole } from '../auth';
import { exec, q, q1 } from '../db';
import { httpError } from '../util';
import { TECH_CARD_FIELDS, TECH_CARD_FROM } from './technicians';

const router = Router();

router.use(requireRole('customer'));

// GET /me — data akun + profil customer.
router.get('/', async (req, res) => {
  const uid = req.auth!.uid;
  const [user, profile] = await Promise.all([
    q1('SELECT id, role, name, email, phone, avatar_color, created_at FROM users WHERE id = $1', [uid]),
    q1('SELECT * FROM customer_profiles WHERE user_id = $1', [uid]),
  ]);
  if (!user) throw httpError(404, 'Akun tidak ditemukan');
  res.json({ user, profile });
});

// PATCH /me — update nama/HP + alamat default.
router.patch('/', async (req, res) => {
  const uid = req.auth!.uid;
  const b = req.body ?? {};
  if (b.areaId) {
    const area = await q1('SELECT id FROM service_areas WHERE id = $1 OR slug = $1', [String(b.areaId)]);
    if (!area) throw httpError(400, 'Area layanan tidak ditemukan');
    b.areaId = area.id;
  }
  await exec('UPDATE users SET name = COALESCE($2, name), phone = COALESCE($3, phone) WHERE id = $1', [
    uid,
    b.name != null ? String(b.name) : null,
    b.phone != null ? String(b.phone) : null,
  ]);
  await exec(
    `INSERT INTO customer_profiles (user_id, default_address, area_id, landmark)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id) DO UPDATE SET
       default_address = COALESCE($2, customer_profiles.default_address),
       area_id = COALESCE($3, customer_profiles.area_id),
       landmark = COALESCE($4, customer_profiles.landmark)`,
    [uid, b.defaultAddress ?? null, b.areaId ?? null, b.landmark ?? null]
  );
  const [user, profile] = await Promise.all([
    q1('SELECT id, role, name, email, phone, avatar_color, created_at FROM users WHERE id = $1', [uid]),
    q1('SELECT * FROM customer_profiles WHERE user_id = $1', [uid]),
  ]);
  res.json({ user, profile });
});

// GET /me/bookings — booking milik customer + ringkasan teknisi.
router.get('/bookings', async (req, res) => {
  const items = await q(
    `SELECT b.*, s.name AS service_name, sa.name AS area_name,
            CASE WHEN tp.id IS NULL THEN NULL ELSE json_build_object(
              'id', tp.id, 'slug', tp.slug, 'businessName', tp.business_name,
              'whatsapp', tp.whatsapp, 'rating', tp.rating,
              'ownerName', u2.name, 'avatarColor', COALESCE(u2.avatar_color, '#FACC15')
            ) END AS technician
     FROM bookings b
     LEFT JOIN technician_profiles tp ON tp.id = b.technician_id
     LEFT JOIN users u2 ON u2.id = tp.user_id
     LEFT JOIN services s ON s.id = b.service_id
     LEFT JOIN service_areas sa ON sa.id = b.area_id
     WHERE b.customer_id = $1
     ORDER BY b.created_at DESC`,
    [req.auth!.uid]
  );
  res.json({ items });
});

// GET /me/jobs — job milik customer + jumlah penawaran.
router.get('/jobs', async (req, res) => {
  const items = await q(
    `SELECT j.*, sc.name AS category_name, sa.name AS area_name,
            (SELECT COUNT(*)::int FROM quotes qt WHERE qt.job_id = j.id) AS quotes_count
     FROM jobs j
     JOIN service_categories sc ON sc.id = j.category_id
     LEFT JOIN service_areas sa ON sa.id = j.area_id
     WHERE j.customer_id = $1
     ORDER BY j.created_at DESC`,
    [req.auth!.uid]
  );
  res.json({ items });
});

// GET /me/notifications
router.get('/notifications', async (req, res) => {
  const uid = req.auth!.uid;
  const [items, unreadRow] = await Promise.all([
    q('SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100', [uid]),
    q1('SELECT COUNT(*)::int AS unread FROM notifications WHERE user_id = $1 AND read = FALSE', [uid]),
  ]);
  res.json({ items, unread: unreadRow?.unread ?? 0 });
});

// POST /me/notifications/read — tandai semua terbaca.
router.post('/notifications/read', async (req, res) => {
  const r = await exec('UPDATE notifications SET read = TRUE WHERE user_id = $1 AND read = FALSE', [
    req.auth!.uid,
  ]);
  res.json({ ok: true, updated: r.rowCount ?? 0 });
});

// GET /me/favorites — TechCard teknisi favorit.
router.get('/favorites', async (req, res) => {
  const items = await q(
    `SELECT ${TECH_CARD_FIELDS} ${TECH_CARD_FROM}
     JOIN favorites f ON f.technician_id = tp.id
     WHERE f.customer_id = $1
     ORDER BY f.created_at DESC`,
    [req.auth!.uid]
  );
  res.json({ items });
});

// PUT /me/favorites/:techId — tambah favorit.
router.put('/favorites/:techId', async (req, res) => {
  const tech = await q1('SELECT id FROM technician_profiles WHERE id = $1 OR slug = $1', [req.params.techId]);
  if (!tech) throw httpError(404, 'Teknisi tidak ditemukan');
  await exec(
    'INSERT INTO favorites (customer_id, technician_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [req.auth!.uid, tech.id]
  );
  res.json({ ok: true });
});

// DELETE /me/favorites/:techId — hapus favorit.
router.delete('/favorites/:techId', async (req, res) => {
  const tech = await q1('SELECT id FROM technician_profiles WHERE id = $1 OR slug = $1', [req.params.techId]);
  if (!tech) throw httpError(404, 'Teknisi tidak ditemukan');
  await exec('DELETE FROM favorites WHERE customer_id = $1 AND technician_id = $2', [req.auth!.uid, tech.id]);
  res.json({ ok: true });
});

export default router;
