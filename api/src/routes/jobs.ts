import { Router } from 'express';
import { optionalAuth, requireRole } from '../auth';
import { exec, q, q1 } from '../db';
import { genId } from '../ids';
import { httpError, notify } from '../util';
import { TECH_CARD_FIELDS, TECH_CARD_FROM } from './technicians';

const router = Router();

const SCHEDULE_TYPES = ['asap', 'today', 'tomorrow', 'date'];
const JOB_STATUSES = ['open', 'assigned', 'done', 'cancelled'];

// GET /jobs?status=open — papan job publik + quotesCount.
router.get('/jobs', async (req, res) => {
  const status = req.query.status ? String(req.query.status) : 'open';
  if (!JOB_STATUSES.includes(status)) throw httpError(400, 'Status job tidak valid');
  const items = await q(
    `SELECT j.*, sc.name AS category_name, sc.slug AS category_slug, sa.name AS area_name,
            (SELECT COUNT(*)::int FROM quotes qt WHERE qt.job_id = j.id) AS quotes_count
     FROM jobs j
     JOIN service_categories sc ON sc.id = j.category_id
     LEFT JOIN service_areas sa ON sa.id = j.area_id
     WHERE j.status = $1
     ORDER BY j.created_at DESC LIMIT 100`,
    [status]
  );
  res.json({ items });
});

// POST /jobs — pasang job baru (guest boleh).
router.post('/jobs', optionalAuth, async (req, res) => {
  const b = req.body ?? {};
  for (const f of ['title', 'categoryId', 'areaId', 'scheduleType']) {
    if (!b[f]) throw httpError(400, `Field ${f} wajib diisi`);
  }
  const customerName = b.customerName || req.auth?.name;
  if (!customerName) throw httpError(400, 'Field customerName wajib diisi');
  if (!SCHEDULE_TYPES.includes(b.scheduleType)) throw httpError(400, 'scheduleType tidak valid');

  const category = await q1('SELECT * FROM service_categories WHERE id = $1 OR slug = $1', [b.categoryId]);
  if (!category) throw httpError(400, 'Kategori tidak ditemukan');
  const area = await q1('SELECT * FROM service_areas WHERE id = $1 OR slug = $1', [b.areaId]);
  if (!area) throw httpError(400, 'Area layanan tidak ditemukan');

  const job = await q1(
    `INSERT INTO jobs
       (id, customer_id, customer_name, title, category_id, description, area_id, address,
        budget_min, budget_max, schedule_type, schedule_date, photos_count)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
    [
      genId('job'),
      req.auth?.role === 'customer' ? req.auth.uid : null,
      String(customerName),
      String(b.title),
      category.id,
      b.description != null ? String(b.description) : '',
      area.id,
      b.address ?? null,
      b.budgetMin != null ? Number(b.budgetMin) : null,
      b.budgetMax != null ? Number(b.budgetMax) : null,
      b.scheduleType,
      b.scheduleDate ?? null,
      b.photosCount != null ? Number(b.photosCount) : 0,
    ]
  );
  res.status(201).json({ job });
});

// GET /jobs/:id — detail job + semua penawaran (dengan TechCard teknisinya).
router.get('/jobs/:id', async (req, res) => {
  const job = await q1(
    `SELECT j.*, sc.name AS category_name, sc.slug AS category_slug, sa.name AS area_name
     FROM jobs j
     JOIN service_categories sc ON sc.id = j.category_id
     LEFT JOIN service_areas sa ON sa.id = j.area_id
     WHERE j.id = $1`,
    [req.params.id]
  );
  if (!job) throw httpError(404, 'Job tidak ditemukan');

  const quotes = await q('SELECT * FROM quotes WHERE job_id = $1 ORDER BY created_at ASC', [job.id]);
  const techIds = quotes.map((x: any) => x.technicianId);
  const cards = techIds.length
    ? await q(`SELECT ${TECH_CARD_FIELDS}, tp.whatsapp ${TECH_CARD_FROM} WHERE tp.id = ANY($1::text[])`, [techIds])
    : [];
  const byId = new Map(cards.map((c: any) => [c.id, c]));

  res.json({
    job,
    quotes: quotes.map((qt: any) => ({ ...qt, technician: byId.get(qt.technicianId) ?? null })),
  });
});

// POST /quotes/:id/accept — pemilik job menerima penawaran.
router.post('/quotes/:id/accept', requireRole('customer'), async (req, res) => {
  const quote = await q1('SELECT * FROM quotes WHERE id = $1', [req.params.id]);
  if (!quote) throw httpError(404, 'Penawaran tidak ditemukan');
  const job = await q1('SELECT * FROM jobs WHERE id = $1', [quote.jobId]);
  if (!job) throw httpError(404, 'Job tidak ditemukan');
  if (job.customerId !== req.auth!.uid) throw httpError(403, 'Anda bukan pemilik job ini');
  if (job.status !== 'open') throw httpError(400, 'Job sudah tidak terbuka');

  const accepted = await q1(`UPDATE quotes SET status = 'accepted' WHERE id = $1 RETURNING *`, [quote.id]);
  await exec(`UPDATE quotes SET status = 'rejected' WHERE job_id = $1 AND id <> $2`, [job.id, quote.id]);
  const updatedJob = await q1(`UPDATE jobs SET status = 'assigned' WHERE id = $1 RETURNING *`, [job.id]);

  const tech = await q1('SELECT user_id FROM technician_profiles WHERE id = $1', [quote.technicianId]);
  if (tech?.userId) {
    await notify(
      tech.userId,
      'Penawaran Anda diterima',
      `Penawaran untuk "${job.title}" diterima customer.`,
      '/mitra/jobs'
    );
  }
  res.json({ quote: accepted, job: updatedJob });
});

export default router;
