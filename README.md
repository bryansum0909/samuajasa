# Samua Jasa

**"Butuh Jasa? Tinggal Pesan."** — Platform jasa lokal Manado: cari, pesan, dan hubungi teknisi terpercaya. Kategori pertama: **jasa instalasi & perbaikan listrik**. Arsitektur multi-service, siap diperluas ke AC, plumbing, cleaning, CCTV, dan jasa lokal lainnya di seluruh Sulawesi Utara.

## Arsitektur

```
web/   Next.js 16 (App Router, Tailwind v4)  → deploy: Vercel
api/   Express + TypeScript + PostgreSQL     → deploy: VPS (pm2 + nginx)
db/    schema.sql + seed.sql (PostgreSQL)    → dijalankan di VPS
docs/  SPEC.md (arsitektur & konvensi), DEPLOY.md (langkah deploy)
```

- Frontend memanggil API lewat `API_URL` (server-side fetch).
- Auth: JWT (HS256) dari API, disimpan sebagai httpOnly cookie oleh web.
- Role: `customer`, `technician`, `admin` — dashboard berbeda per role.
- Upload media: endpoint API (multer) → disimpan di VPS, disajikan via nginx.

## Menjalankan lokal

```bash
# API (butuh PostgreSQL; lihat db/schema.sql + db/seed.sql)
cd api && npm install && cp .env.example .env && npm run dev

# Web
cd web && npm install && cp .env.example .env.local && npm run dev
```

Akun demo (password di seed):
- Customer: `customer@demo.samuajasa.id` / `demo1234`
- Teknisi: `teknisi@demo.samuajasa.id` / `demo1234`
- Admin: `admin@samuajasa.id` / `admin1234`

Lihat [docs/DEPLOY.md](docs/DEPLOY.md) untuk langkah deploy Vercel + VPS.
