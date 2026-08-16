# SAMUA JASA — Spesifikasi Teknis (kontrak internal)

Platform jasa lokal Manado. Brand: **Samua Jasa** — tagline: **"Butuh Jasa? Tinggal Pesan."**
Kategori launch: **Listrik** (struktur multi-service). Bahasa UI: Indonesia.

```
web/   Next.js 16 App Router + Tailwind v4  → Vercel
api/   Express + TypeScript + pg            → VPS (pm2, nginx path /api + /uploads)
db/    schema.sql + seed.sql                → PostgreSQL 16 di VPS (port 5433)
```

## 1. Konvensi umum

- JSON field: **camelCase** (SQL snake_case → dipetakan helper `toCamel`).
- Sukses: langsung objek payload. Error: status HTTP + `{ "error": "pesan dalam bahasa Indonesia" }`.
- Auth: `Authorization: Bearer <JWT>` (HS256, exp 7 hari). Payload: `{ uid, role, name }`.
- Password: scrypt — format `scrypt$<salthex>$<hashhex>` (Node `crypto.scryptSync(pw, salt, 64)`).
- ID: `<prefix>_<12 hex>` (usr_, tech_, bkg_, job_, qte_, rev_, ntf_, med_, bsh_, pay_). Kode booking: `SJ-<4 digit>`.
- Harga: integer rupiah. Format tampilan (web): `Rp150.000`.
- SEMUA query SQL parameterized (`$1, $2…`). Tidak ada string interpolation nilai user.

## 2. Environment

`api/.env` (TIDAK di-commit — lihat `.env.example`):
```
PORT=4001
DATABASE_URL=postgres://samuajasa:<DBPASS>@127.0.0.1:5433/samuajasa
JWT_SECRET=<JWTSECRET>
UPLOAD_DIR=./uploads
CORS_ORIGIN=*
```

`web/.env.local`:
```
API_URL=http://127.0.0.1:4001/api/v1        # server-side; production: https://samuajasa.207-180-248-112.sslip.io/api/v1
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## 3. Kontrak API (base: `/api/v1`)

### Publik
| Method | Path | Body / Query | Respons |
|---|---|---|---|
| GET | `/health` | — | `{ok:true, db:true}` |
| POST | `/auth/login` | `{email, password}` | `{token, user}` |
| POST | `/auth/register` | `{name, email, phone, password}` | `{token, user}` (role customer) |
| POST | `/auth/register-technician` | `{name,email,phone,password,businessName,bio,specialties[],startingPrice,whatsapp,areaIds[],serviceIds[],experienceYears}` | `{token, user, technician}` (status `pending`) |
| GET | `/meta` | — | `{categories[], areas[], settings:{commissionPercent,whatsappAdmin,emergencyEnabled}, promo}` |
| GET | `/services` | `?category=slug` | `{items: Service[]}` |
| GET | `/technicians` | `?category=&area=&q=&sort=rating\|price\|jobs&verified=1&emergency=1&available=1&maxPrice=&limit=&offset=` | `{items: TechCard[], total}` |
| GET | `/technicians/:slug` | — | `{technician, services[], areas[], reviews[], gallery[]}` |
| GET | `/search` | `?q=&area=` | `{services[], technicians: TechCard[]}` |
| POST | `/bookings` | `{customerName, customerPhone, technicianId?, categoryId, serviceId?, need, description, address, areaId, landmark?, scheduleType, scheduleDate?, scheduleTime?, emergency?, photoLabels?[]}` — Bearer opsional (guest boleh) | `{booking}` (+history `requested`; notifikasi ke teknisi & admin) |
| GET | `/bookings/:id` | — | `{booking, history[], technician?, review?}` |
| POST | `/bookings/:id/cancel` | `{reason?}` | `{booking}` |
| POST | `/bookings/:id/review` | `{rating, punctuality, quality, priceFairness, attitude, comment}` | `{review}` (update agregat rating teknisi; booking→`reviewed`) |
| POST | `/emergency` | `{areaId, need}` | `{matches: [{...TechCard, distanceKm, etaMin}]}` (maks 3; teknisi emergency+available, urut jarak area) |
| GET | `/jobs` | `?status=open` | `{items: (Job & {quotesCount})[]}` |
| POST | `/jobs` | `{customerName?, title, categoryId, description, areaId, address?, budgetMin?, budgetMax?, scheduleType, scheduleDate?, photosCount?}` — Bearer opsional | `{job}` |
| GET | `/jobs/:id` | — | `{job, quotes: (Quote & {technician: TechCard})[]}` |
| POST | `/media` | multipart `file` (jpg/png/webp ≤5MB) | `{id, url}` (`/uploads/<nama>`) |

### Customer (Bearer role customer)
| Method | Path | Keterangan |
|---|---|---|
| GET | `/me` | `{user, profile}` |
| PATCH | `/me` | `{name?, phone?, defaultAddress?, areaId?, landmark?}` |
| GET | `/me/bookings` | `{items}` — dengan ringkasan teknisi |
| GET | `/me/jobs` | `{items}` — dengan quotesCount |
| GET | `/me/notifications` | `{items, unread}` |
| POST | `/me/notifications/read` | tandai semua terbaca |
| GET | `/me/favorites` | `{items: TechCard[]}` |
| PUT / DELETE | `/me/favorites/:techId` | tambah/hapus favorit |
| POST | `/quotes/:id/accept` | terima penawaran (pemilik job) → quote accepted, lainnya rejected, job `assigned`, notifikasi teknisi |

### Teknisi (Bearer role technician)
| Method | Path | Keterangan |
|---|---|---|
| GET | `/tech/overview` | `{profile, stats:{jobsDone,rating,reviewCount,earningsMonth,activeBookings,openJobs}, recentReviews[], notifications[]}` |
| GET | `/tech/bookings` | `?status=` — booking milik teknisi ini |
| PATCH | `/tech/bookings/:id/status` | `{status, note?}` — transisi valid: accepted→scheduled→on_the_way→arrived→working→completed (+cancelled). Tambah history + notifikasi customer. `completed` → `jobs_done+1` |
| GET | `/tech/jobs` | job `open` sesuai kategori+area teknisi, sertakan `myQuote` |
| POST | `/tech/jobs/:id/quotes` | `{price, durationEstimate, message}` |
| POST | `/tech/availability` | `{available: boolean}` |
| GET | `/tech/earnings` | `{total, month, items: payment[]}` |
| PATCH | `/tech/profile` | `{bio?, specialties?, startingPrice?, workHours?, areaIds?, serviceIds?, emergency?}` |

### Admin (Bearer role admin)
| Method | Path | Keterangan |
|---|---|---|
| GET | `/admin/stats` | `{customers, technicians, techPending, orders, ordersToday, revenue, commission, pendingOrders, completedOrders, cancelledOrders, topServices[], topAreas[], topTechnicians[], recentReviews[], ordersByDay: [{date,count}] (14 hari)}` |
| GET | `/admin/technicians` | `?status=` |
| GET | `/admin/technicians/:id` | detail + dokumen verifikasi + booking + review |
| PATCH | `/admin/technicians/:id` | `{status?, verified?, featured?, plan?}` — approve → dokumen `approved` + notifikasi |
| GET | `/admin/bookings` | `?status=&q=` |
| GET | `/admin/reviews` | list semua |
| DELETE | `/admin/reviews/:id` | hapus (re-agregat rating) |
| GET / PUT | `/admin/settings` | map settings; PUT `{key, value}` |
| POST / PATCH | `/admin/services`, `/admin/services/:id` | kelola layanan |
| PATCH | `/admin/categories/:id` | `{active?, name?, description?}` |
| POST / PATCH | `/admin/areas`, `/admin/areas/:id` | kelola area |

### Aturan bisnis
- Review: hitung ulang `rating` + `review_count` teknisi (AVG & COUNT dari tabel reviews).
- Booking `completed` oleh teknisi → payment row `pending` dibuat dengan komisi dari settings.
- Rate limit in-memory: 100 req/menit/IP; `/auth/*` 10 req/menit/IP.
- Emergency match: teknisi `emergency=true AND available=true AND status='verified'`, jarak haversine antar koordinat area, `etaMin = round(5 + distanceKm/0.4)`.

## 4. Web — design system

**Tema: dark premium** (satu tema, tidak ada light mode). Font: Plus Jakarta Sans (`next/font/google`).

Token (CSS vars di `globals.css`, dipakai via Tailwind v4 `@theme`):
| Token | Nilai | Kelas |
|---|---|---|
| bg | `#0B1220` | `bg-bg` |
| surface | `#0F1830` | `bg-surface` |
| card | `#131E38` | `bg-card` |
| line | `#1E2B4A` | `border-line` |
| primary | `#FACC15` (kuning listrik) | `bg-primary text-primary` |
| accent | `#F97316` | `text-accent` |
| ink | `#F1F5F9` (teks utama) | `text-ink` |
| muted | `#94A3B8` | `text-muted` |
| success | `#22C55E` | `text-success` |
| danger | `#EF4444` | `text-danger` |
| wa | `#25D366` (WhatsApp) | `bg-wa` |

Prinsip: mobile-first, CTA besar, rounded-2xl card, border `border-line`, whitespace lega, TIDAK playful berlebihan. Teks di atas kuning: `text-[#0B1220]`.

### Komponen inti (`src/components/ui/`) — SUDAH DIBUAT, jangan tulis ulang, impor saja
- `Button` — props: `variant: 'primary'|'secondary'|'ghost'|'wa'|'danger'`, `size: 'sm'|'md'|'lg'`, `href?` (render `<Link>`), `full?`
- `Card` — wrapper `bg-card border border-line rounded-2xl`
- `Badge` — `variant: 'verified'|'success'|'warning'|'muted'|'danger'|'primary'`
- `Rating` — `value`, `count?`, `size?` (bintang ★)
- `Avatar` — `name`, `color`, `size?` (inisial)
- `Input`, `Textarea`, `Select`, `Field` (label+error wrapper)
- `StatusPill` — status booking → label Indonesia + warna
- `EmptyState` — `icon`, `title`, `desc`, `action?`
- `SectionHeading` — `title`, `sub?`, `action?`
- `Stat` — kartu statistik dashboard
- `Steps` — indikator langkah wizard

### Komponen bersama (`src/components/`)
- `Navbar` (session-aware), `Footer`
- `SearchBar` — keyword + select lokasi → `/cari?q=&area=`
- `TechnicianCard` — kartu teknisi untuk listing (foto inisial, rating, jobs, area, harga, status, badge)
- `ReviewCard`, `BookingTimeline`, `WhatsAppButton`, `StickyCTA` (bottom bar mobile), `FaqAccordion`, `CategoryGrid`

### Data & auth di web
- `src/lib/types.ts` — semua tipe TS.
- `src/lib/api.ts` — `api<T>(path, opts)` server-side fetch ke `API_URL` (`cache: 'no-store'` default), otomatis kirim Bearer dari cookie `sj_token`. + `apiPublic` tanpa auth.
- `src/lib/session.ts` — baca cookie `sj_token` (JWT decode payload tanpa verifikasi — verifikasi di API), `getSession(): {uid,role,name}|null`.
- `src/lib/actions.ts` — server actions: login, logout, register, createBooking, cancelBooking, submitReview, createJob, submitQuote, acceptQuote, toggleAvailability, updateBookingStatus, adminPatchTechnician, dst. Semua `redirect()`/`revalidatePath()` sesudah mutasi.
- `src/lib/format.ts` — `rupiah()`, `waLink(number, text)`, `timeAgo()`, `tanggalID()`, `cn()`.
- Login demo dari halaman `/login` (3 akun demo ditampilkan sebagai tombol quick-login).

### Route web
```
/                         homepage (semua section)
/cari?q=&area=            hasil pencarian
/services                 index kategori
/services/[category]      listing teknisi per kategori + filter (electrician → redirect listrik)
/teknisi/[slug]           profil teknisi
/booking/new              wizard booking (?technician=&service=&category=&need=&emergency=1)
/booking/[id]             detail + timeline + WA + tombol review
/booking/[id]/review      form ulasan
/darurat                  flow darurat
/jobs  /jobs/new  /jobs/[id]
/login  /daftar  /daftar-teknisi
/akun  /akun/booking  /akun/jobs  /akun/favorit  /akun/notifikasi
/mitra  /mitra/booking  /mitra/jobs  /mitra/pendapatan  /mitra/profil
/admin  /admin/teknisi  /admin/teknisi/[id]  /admin/booking  /admin/layanan  /admin/ulasan  /admin/pengaturan
/jasa-listrik-manado  (+ SEO pages lain via /[seoSlug])
/blog  /blog/[slug]
```

### Konvensi halaman
- Server components untuk fetch; client components hanya untuk interaksi (wizard, filter, form).
- Setiap halaman: `export const metadata` (title + description Indonesia).
- Loading: `loading.tsx` per segmen penting. Error/empty state selalu ada.
- Guard role: layout `/akun` (customer), `/mitra` (technician), `/admin` (admin) — redirect ke `/login?next=` bila tidak sesuai.
- WhatsApp CTA di semua titik penting; pesan otomatis: `Halo, saya <nama> dari Samua Jasa. Saya membutuhkan <layanan> di <area>. Kode booking: <SJ-xxxx>.`
- Copy: Bahasa Indonesia, sapaan "Anda", sentuhan lokal Manado secukupnya ("torang") pada bagian marketing, bukan pada UI fungsional.

## 5. Deploy

- **API**: VPS Contabo. `pm2 start dist/index.js --name samuajasa-api`. nginx: `location /samuajasa/api/ → 127.0.0.1:4001/api/;` + `location /samuajasa/uploads/ → alias uploads dir`.
- **Web**: Vercel, root directory `web/`, env `API_URL` menunjuk VPS.
- **DB**: PostgreSQL 16 native di VPS, port 5433 (5432 dipakai Supabase docker project lain — JANGAN diubah).
