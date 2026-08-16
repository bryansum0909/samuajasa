import path from 'path';
import { NextFunction, Request, Response } from 'express';
import { pool } from './db';
import { genId } from './ids';

/** Direktori upload (absolut), dipakai index.ts (static) dan routes/media.ts (multer). */
export const UPLOAD_DIR = path.resolve(process.cwd(), process.env.UPLOAD_DIR || './uploads');

/** Error dengan status HTTP — dilempar dari handler, ditangkap error handler global. */
export function httpError(status: number, message: string): Error & { status: number } {
  const err = new Error(message) as Error & { status: number };
  err.status = status;
  return err;
}

/** Jarak haversine (km) antara dua koordinat. */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** Rate limiter in-memory sederhana per IP (fixed window). */
export function rateLimit(max: number, windowMs = 60_000) {
  const hits = new Map<string, { count: number; reset: number }>();
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  }, windowMs);
  timer.unref?.();
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip ?? 'unknown';
    const now = Date.now();
    let bucket = hits.get(key);
    if (!bucket || bucket.reset <= now) {
      bucket = { count: 0, reset: now + windowMs };
      hits.set(key, bucket);
    }
    bucket.count += 1;
    if (bucket.count > max) {
      res.status(429).json({ error: 'Terlalu banyak permintaan. Coba lagi sebentar.' });
      return;
    }
    next();
  };
}

/** Insert notifikasi untuk satu user. */
export async function notify(userId: string, title: string, body = '', href: string | null = null) {
  await pool.query(
    'INSERT INTO notifications (id, user_id, title, body, href) VALUES ($1, $2, $3, $4, $5)',
    [genId('ntf'), userId, title, body, href]
  );
}

/** Insert notifikasi untuk semua admin. */
export async function notifyAdmins(title: string, body = '', href: string | null = null) {
  const r = await pool.query("SELECT id FROM users WHERE role = 'admin'");
  for (const row of r.rows) await notify(row.id, title, body, href);
}

/** Hitung ulang agregat rating + review_count teknisi dari tabel reviews. */
export async function recalcTechRating(technicianId: string) {
  await pool.query(
    `UPDATE technician_profiles SET
       rating = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM reviews WHERE technician_id = $1), 0),
       review_count = (SELECT COUNT(*) FROM reviews WHERE technician_id = $1)
     WHERE id = $1`,
    [technicianId]
  );
}

/** Ambil value JSONB dari tabel settings. */
export async function getSetting<T = any>(key: string): Promise<T | null> {
  const r = await pool.query('SELECT value FROM settings WHERE key = $1', [key]);
  return (r.rows[0]?.value as T) ?? null;
}

/** Slug URL-safe dari teks bebas. */
export function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'item'
  );
}

/** Slug unik untuk tabel tertentu (nama tabel dari konstanta kode, bukan input user). */
export async function uniqueSlug(
  table: 'technician_profiles' | 'services' | 'service_areas',
  base: string
): Promise<string> {
  const b = slugify(base);
  let slug = b;
  for (let i = 2; i <= 50; i++) {
    const r = await pool.query(`SELECT 1 FROM ${table} WHERE slug = $1`, [slug]);
    if (r.rowCount === 0) return slug;
    slug = `${b}-${i}`;
  }
  return `${b}-${Date.now().toString(36)}`;
}

/** Label Indonesia untuk status booking (history & notifikasi). */
export const STATUS_LABEL: Record<string, string> = {
  requested: 'Booking dibuat',
  technician_found: 'Teknisi ditemukan',
  accepted: 'Teknisi menerima pesanan',
  scheduled: 'Pekerjaan dijadwalkan',
  on_the_way: 'Teknisi menuju lokasi',
  arrived: 'Teknisi tiba di lokasi',
  working: 'Pekerjaan sedang dikerjakan',
  completed: 'Pekerjaan selesai',
  confirmed: 'Customer mengonfirmasi hasil',
  reviewed: 'Customer memberi ulasan',
  cancelled: 'Booking dibatalkan',
};
