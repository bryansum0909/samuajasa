# Deploy Samua Jasa

## Arsitektur produksi

```
[Browser] ──HTTPS──> [Vercel: web/ Next.js]
                         │  server-side fetch (API_URL)
                         ▼
[VPS Contabo 207.180.248.112]
  nginx (HTTPS, Let's Encrypt)
    https://samuajasa.207-180-248-112.sslip.io  ──> 127.0.0.1:4001 (pm2: samuajasa-api)
                                                       │
                                                       ▼
                                       PostgreSQL 16 (port 5433, localhost-only)
```

> Catatan penting VPS: port **5432** dipakai Supabase Docker milik project lain (gopijat).
> PostgreSQL milik Samua Jasa jalan di port **5433**. Jangan diubah.

## 1. Backend (VPS)

Lokasi: `/opt/samuajasa` (clone repo GitHub).

```bash
# pertama kali
cd /opt && git clone https://github.com/bryansum0909/samuajasa.git
cd samuajasa/api && cp .env.example .env   # isi DATABASE_URL (port 5433) + JWT_SECRET
npm install && npm run build
pm2 start dist/index.js --name samuajasa-api && pm2 save

# update versi baru
cd /opt/samuajasa && git pull
cd api && npm install && npm run build && pm2 restart samuajasa-api
```

- nginx site: `/etc/nginx/sites-available/samuajasa-api` (proxy → 127.0.0.1:4001, `client_max_body_size 8m`).
- SSL: certbot, domain `samuajasa.207-180-248-112.sslip.io` (pola sslip.io, sama seperti project lain di VPS ini).
- Log: `pm2 logs samuajasa-api`.

## 2. Database (VPS)

```bash
# apply ulang schema + seed (menghapus data!)
cd /opt/samuajasa
PGPASSWORD=<DBPASS> psql -h 127.0.0.1 -p 5433 -U samuajasa -d samuajasa -f db/schema.sql
PGPASSWORD=<DBPASS> psql -h 127.0.0.1 -p 5433 -U samuajasa -d samuajasa -f db/seed.sql
```

Backup harian (opsional): `pg_dump -h 127.0.0.1 -p 5433 -U samuajasa samuajasa | gzip > backup.sql.gz`

## 3. Frontend (Vercel)

1. vercel.com → **Add New Project** → import repo `bryansum0909/samuajasa`.
2. **Root Directory: `web`** (penting).
3. Framework preset: Next.js (otomatis).
4. Environment Variables:
   | Nama | Nilai |
   |---|---|
   | `API_URL` | `https://samuajasa.207-180-248-112.sslip.io/api/v1` |
   | `NEXT_PUBLIC_SITE_URL` | `https://<project>.vercel.app` (atau domain sendiri) |
5. Deploy. Setiap push ke `main` → auto-deploy.

## 4. Development lokal

```bash
# tunnel DB dari laptop → VPS (terminal terpisah, biarkan jalan)
ssh -i ~/.ssh/hermes_dashboard -N -L 15433:127.0.0.1:5433 root@207.180.248.112

# API lokal (api/.env → DATABASE_URL port 15433)
cd api && npm run dev          # http://127.0.0.1:4001

# Web lokal (web/.env.local → API_URL http://127.0.0.1:4001/api/v1)
cd web && npm run dev          # http://localhost:3000
```

Akun demo: lihat README.md.

## 5. Langkah berikutnya (saat serius production)

- Beli domain (mis. `samuajasa.id`) → arahkan ke Vercel + subdomain `api.` ke VPS, ganti cert.
- Ganti `JWT_SECRET` & password DB, simpan di password manager.
- Aktifkan backup DB otomatis (cron + pg_dump).
- WhatsApp Business API / webhook untuk notifikasi otomatis (struktur endpoint sudah siap).
- Payment gateway (Midtrans/Xendit) — tabel `payments` sudah siap.
