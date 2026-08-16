import { Router } from 'express';
import { hashPassword, signToken, verifyPassword } from '../auth';
import { exec, q1 } from '../db';
import { genId } from '../ids';
import { httpError, notifyAdmins, uniqueSlug } from '../util';

const router = Router();

function publicUser(user: any) {
  if (!user) return user;
  const { passwordHash, ...rest } = user;
  return rest;
}

// POST /auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) throw httpError(400, 'Email dan password wajib diisi');
  const user = await q1('SELECT * FROM users WHERE lower(email) = lower($1)', [String(email)]);
  if (!user || !verifyPassword(String(password), user.passwordHash)) {
    throw httpError(401, 'Email atau password salah');
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

// POST /auth/register — akun customer baru.
router.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body ?? {};
  if (!name || !email || !phone || !password) {
    throw httpError(400, 'Nama, email, nomor HP, dan password wajib diisi');
  }
  if (String(password).length < 6) throw httpError(400, 'Password minimal 6 karakter');
  const exists = await q1('SELECT id FROM users WHERE lower(email) = lower($1)', [String(email)]);
  if (exists) throw httpError(409, 'Email sudah terdaftar');

  const id = genId('usr');
  const user = await q1(
    `INSERT INTO users (id, role, name, email, phone, password_hash)
     VALUES ($1, 'customer', $2, lower($3), $4, $5) RETURNING *`,
    [id, String(name), String(email), String(phone), hashPassword(String(password))]
  );
  await exec('INSERT INTO customer_profiles (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [id]);
  res.status(201).json({ token: signToken(user!), user: publicUser(user) });
});

// POST /auth/register-technician — akun teknisi baru (status pending).
router.post('/register-technician', async (req, res) => {
  const b = req.body ?? {};
  for (const f of ['name', 'email', 'phone', 'password', 'businessName', 'whatsapp']) {
    if (!b[f]) throw httpError(400, `Field ${f} wajib diisi`);
  }
  if (String(b.password).length < 6) throw httpError(400, 'Password minimal 6 karakter');
  const exists = await q1('SELECT id FROM users WHERE lower(email) = lower($1)', [String(b.email)]);
  if (exists) throw httpError(409, 'Email sudah terdaftar');

  const userId = genId('usr');
  const user = await q1(
    `INSERT INTO users (id, role, name, email, phone, password_hash)
     VALUES ($1, 'technician', $2, lower($3), $4, $5) RETURNING *`,
    [userId, String(b.name), String(b.email), String(b.phone), hashPassword(String(b.password))]
  );

  const areaIds: string[] = Array.isArray(b.areaIds) ? b.areaIds.map(String) : [];
  const serviceIds: string[] = Array.isArray(b.serviceIds) ? b.serviceIds.map(String) : [];
  const baseArea = areaIds.length
    ? await q1('SELECT id FROM service_areas WHERE id = ANY($1::text[]) ORDER BY sort LIMIT 1', [
        areaIds,
      ])
    : null;

  const techId = genId('tech');
  const slug = await uniqueSlug('technician_profiles', String(b.businessName));
  const technician = await q1(
    `INSERT INTO technician_profiles
       (id, user_id, slug, business_name, bio, specialties, starting_price, whatsapp,
        base_area_id, status, verified, experience_years)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending', FALSE, $10) RETURNING *`,
    [
      techId,
      userId,
      slug,
      String(b.businessName),
      b.bio != null ? String(b.bio) : '',
      Array.isArray(b.specialties) ? b.specialties.map(String) : [],
      b.startingPrice != null ? Number(b.startingPrice) : null,
      String(b.whatsapp),
      baseArea?.id ?? null,
      b.experienceYears != null ? Number(b.experienceYears) : 1,
    ]
  );
  if (areaIds.length) {
    await exec(
      `INSERT INTO technician_areas (technician_id, area_id)
       SELECT $1, id FROM service_areas WHERE id = ANY($2::text[]) ON CONFLICT DO NOTHING`,
      [techId, areaIds]
    );
  }
  if (serviceIds.length) {
    await exec(
      `INSERT INTO technician_services (technician_id, service_id)
       SELECT $1, id FROM services WHERE id = ANY($2::text[]) ON CONFLICT DO NOTHING`,
      [techId, serviceIds]
    );
  }
  await notifyAdmins(
    'Teknisi baru menunggu verifikasi',
    `${b.businessName} mendaftar dan menunggu approval.`,
    '/admin/teknisi'
  );
  res.status(201).json({ token: signToken(user!), user: publicUser(user), technician });
});

export default router;
