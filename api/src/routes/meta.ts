import { Router } from 'express';
import { pool, q, q1 } from '../db';
import { getSetting } from '../util';
import { TECH_CARD_FIELDS, TECH_CARD_FROM } from './technicians';

const router = Router();

// GET /health — cek server + koneksi database.
router.get('/health', async (_req, res) => {
  let db = false;
  try {
    await pool.query('SELECT 1');
    db = true;
  } catch {
    db = false;
  }
  res.status(db ? 200 : 500).json({ ok: db, db });
});

// GET /meta — kategori, area, settings publik, promo aktif.
router.get('/meta', async (_req, res) => {
  const [categories, areas, promo, commission, waAdmin, emergency] = await Promise.all([
    q('SELECT * FROM service_categories ORDER BY sort, name'),
    q('SELECT * FROM service_areas WHERE active = TRUE ORDER BY sort, name'),
    q1(
      `SELECT * FROM promotions
       WHERE active = TRUE
         AND (starts_at IS NULL OR starts_at <= now())
         AND (ends_at IS NULL OR ends_at >= now())
       ORDER BY starts_at DESC NULLS LAST LIMIT 1`
    ),
    getSetting<{ percent: number }>('commission'),
    getSetting<{ number: string }>('whatsapp_admin'),
    getSetting<{ enabled: boolean }>('emergency'),
  ]);
  res.json({
    categories,
    areas,
    settings: {
      commissionPercent: Number(commission?.percent ?? 15),
      whatsappAdmin: waAdmin?.number ?? null,
      emergencyEnabled: Boolean(emergency?.enabled ?? false),
    },
    promo: promo ?? null,
  });
});

// GET /services?category=slug — daftar layanan aktif.
router.get('/services', async (req, res) => {
  const category = req.query.category ? String(req.query.category) : null;
  const params: any[] = [];
  let where = 's.active = TRUE';
  if (category) {
    params.push(category);
    where += ' AND (sc.slug = $1 OR sc.id = $1)';
  }
  const items = await q(
    `SELECT s.*, sc.slug AS category_slug, sc.name AS category_name
     FROM services s JOIN service_categories sc ON sc.id = s.category_id
     WHERE ${where} ORDER BY s.sort, s.name`,
    params
  );
  res.json({ items });
});

// GET /search?q=&area= — cari layanan + teknisi sekaligus.
router.get('/search', async (req, res) => {
  const qs = req.query.q ? String(req.query.q).trim() : '';
  const area = req.query.area ? String(req.query.area) : '';
  if (!qs && !area) {
    res.json({ services: [], technicians: [] });
    return;
  }

  const services = qs
    ? await q(
        `SELECT s.*, sc.slug AS category_slug, sc.name AS category_name
         FROM services s JOIN service_categories sc ON sc.id = s.category_id
         WHERE s.active = TRUE AND (s.name ILIKE $1 OR s.description ILIKE $1)
         ORDER BY s.sort, s.name LIMIT 20`,
        [`%${qs}%`]
      )
    : [];

  const where: string[] = [`tp.status = 'verified'`];
  const params: any[] = [];
  const p = (v: any) => {
    params.push(v);
    return `$${params.length}`;
  };
  if (qs) {
    const x = p(`%${qs}%`);
    where.push(`(tp.business_name ILIKE ${x} OR tp.specialties::text ILIKE ${x}
      OR EXISTS (SELECT 1 FROM technician_services ts JOIN services s2 ON s2.id = ts.service_id
                 WHERE ts.technician_id = tp.id AND s2.name ILIKE ${x}))`);
  }
  if (area) {
    const x = p(area);
    where.push(`EXISTS (SELECT 1 FROM technician_areas ta JOIN service_areas sa ON sa.id = ta.area_id
      WHERE ta.technician_id = tp.id AND (sa.slug = ${x} OR sa.id = ${x}))`);
  }
  const technicians = await q(
    `SELECT ${TECH_CARD_FIELDS} ${TECH_CARD_FROM}
     WHERE ${where.join(' AND ')}
     ORDER BY tp.featured DESC, tp.rating DESC, tp.review_count DESC LIMIT 12`,
    params
  );

  res.json({ services, technicians });
});

export default router;
