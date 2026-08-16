import { randomBytes } from 'crypto';
import { pool } from './db';

/** ID pendek: prefix_<12 hex>. */
export function genId(prefix: string): string {
  return `${prefix}_${randomBytes(6).toString('hex')}`;
}

/** Kode booking manusiawi SJ-<4 digit>; retry saat bentrok. */
export async function genBookingCode(): Promise<string> {
  for (let i = 0; i < 50; i++) {
    const code = `SJ-${Math.floor(1000 + Math.random() * 9000)}`;
    const r = await pool.query('SELECT 1 FROM bookings WHERE code = $1', [code]);
    if (r.rowCount === 0) return code;
  }
  throw new Error('Gagal membuat kode booking unik');
}
