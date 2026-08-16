import { Pool, types } from 'pg';

// pg mengembalikan string untuk NUMERIC & BIGINT — parse ke number agar JSON konsisten.
types.setTypeParser(1700, (v: string) => parseFloat(v)); // NUMERIC (rating, commission_percent)
types.setTypeParser(20, (v: string) => parseInt(v, 10)); // BIGINT (COUNT/SUM)
types.setTypeParser(1082, (v: string) => v); // DATE -> 'YYYY-MM-DD' (string, bukan Date)

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
});

/** snake_case -> camelCase (rekursif) untuk hasil query. */
export function toCamel<T = any>(value: any): T {
  if (Array.isArray(value)) return value.map((v) => toCamel(v)) as any;
  if (value instanceof Date) return value as any;
  if (value !== null && typeof value === 'object' && value.constructor === Object) {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k.replace(/_([a-z0-9])/g, (_m, c: string) => c.toUpperCase())] = toCamel(v);
    }
    return out as T;
  }
  return value;
}

/** Query berparameter; rows dikembalikan sudah camelCase. */
export async function q<T = any>(text: string, params: any[] = []): Promise<T[]> {
  const r = await pool.query(text, params);
  return toCamel<T[]>(r.rows);
}

/** Satu row (atau null). */
export async function q1<T = any>(text: string, params: any[] = []): Promise<T | null> {
  const rows = await q<T>(text, params);
  return rows[0] ?? null;
}

/** Eksekusi tanpa mapping — untuk UPDATE/DELETE yang butuh rowCount. */
export async function exec(text: string, params: any[] = []) {
  return pool.query(text, params);
}
