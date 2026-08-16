import { Router } from 'express';
import { q, q1 } from '../db';
import { httpError } from '../util';

/**
 * Kolom TechCard (kontrak SPEC): id, slug, businessName, ownerName, avatarColor,
 * rating, reviewCount, jobsDone, verified, available, emergency, featured, plan,
 * startingPrice, responseTimeMin, specialties, areas[{slug,name}].
 */
export const TECH_CARD_FIELDS = `
  tp.id, tp.slug, tp.business_name, u.name AS owner_name,
  COALESCE(u.avatar_color, '#FACC15') AS avatar_color,
  tp.rating, tp.review_count, tp.jobs_done, tp.verified, tp.available, tp.emergency,
  tp.featured, tp.plan, tp.starting_price, tp.response_time_min, tp.specialties,
  COALESCE((SELECT json_agg(json_build_object('slug', sa.slug, 'name', sa.name) ORDER BY sa.sort, sa.name)
            FROM technician_areas ta JOIN service_areas sa ON sa.id = ta.area_id
            WHERE ta.technician_id = tp.id), '[]'::json) AS areas`;

export const TECH_CARD_FROM = `FROM technician_profiles tp LEFT JOIN users u ON u.id = tp.user_id`;

const router = Router();

// GET /technicians — listing publik (hanya status 'verified') dengan filter & sort.
router.get('/', async (req, res) => {
  const qs = req.query.q ? String(req.query.q) : null;
  const category = req.query.category ? String(req.query.category) : null;
  const area = req.query.area ? String(req.query.area) : null;
  const sort = req.query.sort ? String(req.query.sort) : null;
  const maxPrice = req.query.maxPrice ? parseInt(String(req.query.maxPrice), 10) : null;
  const limit = Math.min(Math.max(parseInt(String(req.query.limit ?? '50'), 10) || 50, 1), 100);
  const offset = Math.max(parseInt(String(req.query.offset ?? '0'), 10) || 0, 0);

  const where: string[] = [`tp.status = 'verified'`];
  const params: any[] = [];
  const p = (v: any) => {
    params.push(v);
    return `$${params.length}`;
  };

  if (qs) {
    const x = p(`%${qs}%`);
    where.push(`(tp.business_name ILIKE ${x} OR tp.specialties::text ILIKE ${x})`);
  }
  if (category) {
    const x = p(category);
    where.push(`EXISTS (
      SELECT 1 FROM technician_services ts
      JOIN services s ON s.id = ts.service_id
      JOIN service_categories sc ON sc.id = s.category_id
      WHERE ts.technician_id = tp.id AND (sc.slug = ${x} OR sc.id = ${x}))`);
  }
  if (area) {
    const x = p(area);
    where.push(`EXISTS (
      SELECT 1 FROM technician_areas ta
      JOIN service_areas sa ON sa.id = ta.area_id
      WHERE ta.technician_id = tp.id AND (sa.slug = ${x} OR sa.id = ${x}))`);
  }
  if (req.query.verified === '1') where.push('tp.verified = TRUE');
  if (req.query.emergency === '1') where.push('tp.emergency = TRUE');
  if (req.query.available === '1') where.push('tp.available = TRUE');
  if (maxPrice != null && Number.isFinite(maxPrice)) where.push(`tp.starting_price <= ${p(maxPrice)}`);

  const orderBy =
    sort === 'rating'
      ? 'tp.rating DESC, tp.review_count DESC'
      : sort === 'price'
        ? 'tp.starting_price ASC NULLS LAST, tp.rating DESC'
        : sort === 'jobs'
          ? 'tp.jobs_done DESC, tp.rating DESC'
          : 'tp.featured DESC, tp.rating DESC, tp.review_count DESC';

  const whereSql = `WHERE ${where.join(' AND ')}`;
  const filterParams = [...params];
  const items = await q(
    `SELECT ${TECH_CARD_FIELDS} ${TECH_CARD_FROM} ${whereSql}
     ORDER BY ${orderBy} LIMIT ${p(limit)} OFFSET ${p(offset)}`,
    params
  );
  const totalRow = await q1<{ total: number }>(
    `SELECT COUNT(*)::int AS total FROM technician_profiles tp ${whereSql}`,
    filterParams
  );
  res.json({ items, total: totalRow?.total ?? 0 });
});

// GET /technicians/:slug — profil lengkap.
router.get('/:slug', async (req, res) => {
  const technician = await q1(
    `SELECT tp.*, u.name AS owner_name, COALESCE(u.avatar_color, '#FACC15') AS avatar_color,
            ba.name AS base_area_name, ba.slug AS base_area_slug
     FROM technician_profiles tp
     LEFT JOIN users u ON u.id = tp.user_id
     LEFT JOIN service_areas ba ON ba.id = tp.base_area_id
     WHERE (tp.slug = $1 OR tp.id = $1) AND tp.status = 'verified'`,
    [req.params.slug]
  );
  if (!technician) throw httpError(404, 'Teknisi tidak ditemukan');
  delete (technician as any).passwordHash;

  const [services, areas, reviews, gallery] = await Promise.all([
    q(
      `SELECT s.*, ts.custom_price
       FROM technician_services ts JOIN services s ON s.id = ts.service_id
       WHERE ts.technician_id = $1 AND s.active = TRUE
       ORDER BY s.sort, s.name`,
      [technician.id]
    ),
    q(
      `SELECT sa.id, sa.slug, sa.name, sa.city
       FROM technician_areas ta JOIN service_areas sa ON sa.id = ta.area_id
       WHERE ta.technician_id = $1 ORDER BY sa.sort, sa.name`,
      [technician.id]
    ),
    q(`SELECT * FROM reviews WHERE technician_id = $1 ORDER BY created_at DESC LIMIT 20`, [
      technician.id,
    ]),
    q(
      `SELECT id, label, meta->>'color' AS color
       FROM media WHERE technician_id = $1 AND kind = 'gallery'
       ORDER BY created_at DESC`,
      [technician.id]
    ),
  ]);

  res.json({ technician, services, areas, reviews, gallery });
});

export default router;
