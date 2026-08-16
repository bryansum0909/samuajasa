// Utility: kembalikan data demo ke kondisi wajar setelah pengujian API.
// Jalankan dari folder api/:  node scripts/restore-demo-data.mjs
// Membaca DATABASE_URL dari .env (tidak ada kredensial hard-code).
import 'dotenv/config';
import { randomBytes } from 'crypto';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const genId = (p) => `${p}_${randomBytes(6).toString('hex')}`;

async function run() {
  // 1. Hapus booking uji 'Tes review flow' + notifikasinya.
  const flow = await pool.query(`SELECT id FROM bookings WHERE need = 'Tes review flow'`);
  for (const r of flow.rows) {
    await pool.query('DELETE FROM notifications WHERE href = $1', [`/booking/${r.id}`]);
  }
  const delBk = await pool.query(`DELETE FROM bookings WHERE need = 'Tes review flow'`);
  console.log(`bookings 'Tes review flow' dihapus: ${delBk.rowCount}`);

  // 2. Booking 'Tes Curl' yang tertinggal di status requested -> cancelled.
  const stray = await pool.query(
    `UPDATE bookings SET status = 'cancelled', updated_at = now()
     WHERE customer_name = 'Tes Curl' AND status = 'requested' RETURNING id`
  );
  for (const r of stray.rows) {
    await pool.query(
      `INSERT INTO booking_status_history (id, booking_id, status, note)
       VALUES ($1, $2, 'cancelled', 'Dibatalkan (bersih-bersih pengujian)')`,
      [genId('bsh'), r.id]
    );
  }
  console.log(`booking 'Tes Curl' requested -> cancelled: ${stray.rowCount}`);

  // 3. Hapus job uji + quotes (cascade) + notifikasinya.
  const jobs = await pool.query(`SELECT id FROM jobs WHERE title LIKE 'Job uji otomatis%'`);
  for (const r of jobs.rows) {
    await pool.query('DELETE FROM notifications WHERE href = $1', [`/jobs/${r.id}`]);
  }
  const delJobs = await pool.query(`DELETE FROM jobs WHERE title LIKE 'Job uji otomatis%'`);
  console.log(`jobs uji dihapus: ${delJobs.rowCount}`);

  // 4. Notifikasi sisa pengujian (pola spesifik, seed tidak tersentuh).
  const dels = [
    await pool.query(`DELETE FROM notifications WHERE body LIKE '%Tes review flow%'`),
    await pool.query(`DELETE FROM notifications WHERE title = 'Penawaran Anda diterima'`),
    await pool.query(`DELETE FROM notifications WHERE body LIKE '%Job uji otomatis%'`),
    await pool.query(
      `DELETE FROM notifications WHERE title LIKE 'Ulasan baru%' AND body LIKE '%memberi ulasan untuk %' AND body NOT LIKE '%bintang%'`
    ),
    await pool.query(`DELETE FROM notifications WHERE title = 'Akun teknisi Anda terverifikasi'`),
    await pool.query(
      `DELETE FROM notifications WHERE title = 'Teknisi baru menunggu verifikasi' AND body LIKE '%Uji Teknik Service%'`
    ),
  ];
  console.log(`notifikasi uji dihapus: ${dels.reduce((a, r) => a + r.rowCount, 0)}`);

  // 5. Hapus akun uji (@test.samuajasa.id): profil teknisi dulu, lalu user (cascade sisanya).
  const delProf = await pool.query(
    `DELETE FROM technician_profiles WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@test.samuajasa.id')`
  );
  const delUsers = await pool.query(`DELETE FROM users WHERE email LIKE '%@test.samuajasa.id'`);
  console.log(`akun uji dihapus: ${delUsers.rowCount} user, ${delProf.rowCount} profil teknisi`);

  // 6. Pulihkan agregat marketing tech_andi (seed) — jobs_done 288 = 287 seed + penyelesaian bkg_1004.
  await pool.query(
    `UPDATE technician_profiles SET rating = 4.90, review_count = 118, jobs_done = 288 WHERE id = 'tech_andi'`
  );
  console.log('tech_andi dipulihkan: rating 4.90, review_count 118, jobs_done 288');

  // 7. Dokumen verifikasi tech_nyala kembali pending (ikut ter-approve saat uji PATCH approve).
  await pool.query(
    `UPDATE verification_documents SET status = 'pending', note = 'Menunggu review admin' WHERE id = 'vrf_03'`
  );
  await pool.query(`UPDATE verification_documents SET status = 'pending', note = NULL WHERE id = 'vrf_04'`);
  console.log('vrf_03/vrf_04 kembali pending');

  const s = await pool.query(`SELECT
    (SELECT COUNT(*) FROM technician_profiles) AS tech,
    (SELECT COUNT(*) FROM technician_profiles WHERE status = 'pending') AS pending,
    (SELECT COUNT(*) FROM users) AS users,
    (SELECT rating FROM technician_profiles WHERE id = 'tech_andi') AS andi_rating,
    (SELECT review_count FROM technician_profiles WHERE id = 'tech_andi') AS andi_rc,
    (SELECT COUNT(*) FROM bookings) AS bookings,
    (SELECT COUNT(*) FROM jobs) AS jobs,
    (SELECT COUNT(*) FROM payments) AS payments`);
  console.log('STATE:', s.rows[0]);
  await pool.end();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
