-- ============================================================
-- SAMUA JASA — PostgreSQL schema
-- Platform jasa lokal Manado (multi-service marketplace)
-- Jalankan di database dedicated: samuajasa
-- ============================================================

DROP TABLE IF EXISTS coupons CASCADE;
DROP TABLE IF EXISTS promotions CASCADE;
DROP TABLE IF EXISTS settings CASCADE;
DROP TABLE IF EXISTS favorites CASCADE;
DROP TABLE IF EXISTS verification_documents CASCADE;
DROP TABLE IF EXISTS media CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS booking_status_history CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS quotes CASCADE;
DROP TABLE IF EXISTS jobs CASCADE;
DROP TABLE IF EXISTS technician_availability CASCADE;
DROP TABLE IF EXISTS technician_areas CASCADE;
DROP TABLE IF EXISTS technician_services CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS technician_profiles CASCADE;
DROP TABLE IF EXISTS customer_profiles CASCADE;
DROP TABLE IF EXISTS service_areas CASCADE;
DROP TABLE IF EXISTS service_categories CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ------------------------------------------------------------
-- USERS & PROFILES
-- Admin = users.role 'admin' (tidak perlu tabel admin terpisah)
-- ------------------------------------------------------------

CREATE TABLE users (
  id            TEXT PRIMARY KEY,                      -- usr_xxx
  role          TEXT NOT NULL CHECK (role IN ('customer','technician','admin')),
  name          TEXT NOT NULL,
  email         TEXT UNIQUE,
  phone         TEXT,                                  -- 62xxxxxxxxxx
  password_hash TEXT,                                  -- scrypt$salt$hash
  avatar_color  TEXT NOT NULL DEFAULT '#FACC15',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE customer_profiles (
  user_id         TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  default_address TEXT,
  area_id         TEXT,
  landmark        TEXT,
  notes           TEXT
);

CREATE TABLE service_areas (
  id     TEXT PRIMARY KEY,          -- area_xxx
  slug   TEXT UNIQUE NOT NULL,
  name   TEXT NOT NULL,
  city   TEXT NOT NULL DEFAULT 'Manado',   -- dinamis: nanti Tomohon, Bitung, dst.
  lat    DOUBLE PRECISION,
  lng    DOUBLE PRECISION,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort   INT NOT NULL DEFAULT 100
);

CREATE TABLE service_categories (
  id          TEXT PRIMARY KEY,     -- cat_xxx
  slug        TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  icon        TEXT NOT NULL DEFAULT '🔧',   -- emoji icon
  description TEXT NOT NULL DEFAULT '',
  active      BOOLEAN NOT NULL DEFAULT FALSE,  -- listrik = kategori launch pertama
  sort        INT NOT NULL DEFAULT 100
);

CREATE TABLE services (
  id          TEXT PRIMARY KEY,     -- svc_xxx
  category_id TEXT NOT NULL REFERENCES service_categories(id) ON DELETE CASCADE,
  slug        TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price_model TEXT NOT NULL CHECK (price_model IN ('fixed','starting','quote')),
  price       INT,                  -- rupiah; NULL untuk model 'quote'
  unit        TEXT,                 -- 'per titik', 'per kunjungan', dst
  emergency   BOOLEAN NOT NULL DEFAULT FALSE,
  active      BOOLEAN NOT NULL DEFAULT TRUE,
  sort        INT NOT NULL DEFAULT 100
);

CREATE TABLE technician_profiles (
  id                TEXT PRIMARY KEY,   -- tech_xxx
  user_id           TEXT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  slug              TEXT UNIQUE NOT NULL,
  business_name     TEXT NOT NULL,
  bio               TEXT NOT NULL DEFAULT '',
  specialties       TEXT[] NOT NULL DEFAULT '{}',
  starting_price    INT,
  whatsapp          TEXT NOT NULL,
  work_hours        TEXT NOT NULL DEFAULT '08.00 - 20.00 WITA',
  base_area_id      TEXT REFERENCES service_areas(id),
  verified          BOOLEAN NOT NULL DEFAULT FALSE,
  status            TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','verified','suspended')),
  available         BOOLEAN NOT NULL DEFAULT TRUE,
  emergency         BOOLEAN NOT NULL DEFAULT FALSE,   -- melayani panggilan darurat
  featured          BOOLEAN NOT NULL DEFAULT FALSE,   -- monetisasi: featured provider
  plan              TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','pro','premium')),
  rating            NUMERIC(3,2) NOT NULL DEFAULT 0,
  review_count      INT NOT NULL DEFAULT 0,
  jobs_done         INT NOT NULL DEFAULT 0,
  response_time_min INT NOT NULL DEFAULT 30,
  experience_years  INT NOT NULL DEFAULT 1,
  joined_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE technician_services (
  technician_id TEXT NOT NULL REFERENCES technician_profiles(id) ON DELETE CASCADE,
  service_id    TEXT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  custom_price  INT,
  PRIMARY KEY (technician_id, service_id)
);

CREATE TABLE technician_areas (
  technician_id TEXT NOT NULL REFERENCES technician_profiles(id) ON DELETE CASCADE,
  area_id       TEXT NOT NULL REFERENCES service_areas(id) ON DELETE CASCADE,
  PRIMARY KEY (technician_id, area_id)
);

CREATE TABLE technician_availability (
  technician_id TEXT NOT NULL REFERENCES technician_profiles(id) ON DELETE CASCADE,
  day_of_week   INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),  -- 0=Minggu
  start_time    TEXT NOT NULL DEFAULT '08:00',
  end_time      TEXT NOT NULL DEFAULT '20:00',
  PRIMARY KEY (technician_id, day_of_week)
);

-- ------------------------------------------------------------
-- JOB MARKETPLACE (customer post job -> teknisi kirim penawaran)
-- ------------------------------------------------------------

CREATE TABLE jobs (
  id            TEXT PRIMARY KEY,   -- job_xxx
  customer_id   TEXT REFERENCES users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  title         TEXT NOT NULL,
  category_id   TEXT NOT NULL REFERENCES service_categories(id),
  description   TEXT NOT NULL DEFAULT '',
  area_id       TEXT REFERENCES service_areas(id),
  address       TEXT,
  budget_min    INT,
  budget_max    INT,
  schedule_type TEXT NOT NULL DEFAULT 'asap'
                CHECK (schedule_type IN ('asap','today','tomorrow','date')),
  schedule_date DATE,
  photos_count  INT NOT NULL DEFAULT 0,
  status        TEXT NOT NULL DEFAULT 'open'
                CHECK (status IN ('open','assigned','done','cancelled')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE quotes (
  id                TEXT PRIMARY KEY,   -- qte_xxx
  job_id            TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  technician_id     TEXT NOT NULL REFERENCES technician_profiles(id) ON DELETE CASCADE,
  price             INT NOT NULL,
  duration_estimate TEXT NOT NULL DEFAULT '',
  message           TEXT NOT NULL DEFAULT '',
  status            TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','accepted','rejected')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (job_id, technician_id)
);

-- ------------------------------------------------------------
-- BOOKINGS
-- ------------------------------------------------------------

CREATE TABLE bookings (
  id             TEXT PRIMARY KEY,   -- bkg_xxx
  code           TEXT UNIQUE NOT NULL,   -- SJ-XXXX (kode manusiawi)
  customer_id    TEXT REFERENCES users(id) ON DELETE SET NULL,  -- NULL = guest booking
  customer_name  TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  technician_id  TEXT REFERENCES technician_profiles(id) ON DELETE SET NULL,
  category_id    TEXT NOT NULL REFERENCES service_categories(id),
  service_id     TEXT REFERENCES services(id),
  need           TEXT NOT NULL DEFAULT '',       -- 'Listrik mati', 'Korsleting', dst
  description    TEXT NOT NULL DEFAULT '',
  address        TEXT NOT NULL,
  area_id        TEXT REFERENCES service_areas(id),
  landmark       TEXT,
  lat            DOUBLE PRECISION,
  lng            DOUBLE PRECISION,
  schedule_type  TEXT NOT NULL DEFAULT 'asap'
                 CHECK (schedule_type IN ('asap','today','tomorrow','date')),
  schedule_date  DATE,
  schedule_time  TEXT,
  status         TEXT NOT NULL DEFAULT 'requested'
                 CHECK (status IN ('requested','technician_found','accepted','scheduled',
                                   'on_the_way','arrived','working','completed',
                                   'confirmed','reviewed','cancelled')),
  emergency      BOOLEAN NOT NULL DEFAULT FALSE,
  price_estimate INT,
  final_price    INT,
  payment_method TEXT CHECK (payment_method IN ('cash','transfer','qris')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE booking_status_history (
  id         TEXT PRIMARY KEY,      -- bsh_xxx
  booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  status     TEXT NOT NULL,
  note       TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE payments (
  id                TEXT PRIMARY KEY,   -- pay_xxx
  booking_id        TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  amount            INT NOT NULL,
  method            TEXT NOT NULL CHECK (method IN ('cash','transfer','qris')),
  status            TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','paid','refunded','failed')),
  commission_percent NUMERIC(5,2) NOT NULL DEFAULT 15,
  commission_amount INT NOT NULL DEFAULT 0,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE reviews (
  id             TEXT PRIMARY KEY,   -- rev_xxx
  booking_id     TEXT UNIQUE REFERENCES bookings(id) ON DELETE SET NULL,
  technician_id  TEXT NOT NULL REFERENCES technician_profiles(id) ON DELETE CASCADE,
  customer_id    TEXT REFERENCES users(id) ON DELETE SET NULL,
  customer_name  TEXT NOT NULL,
  rating         INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  punctuality    INT CHECK (punctuality BETWEEN 1 AND 5),
  quality        INT CHECK (quality BETWEEN 1 AND 5),
  price_fairness INT CHECK (price_fairness BETWEEN 1 AND 5),
  attitude       INT CHECK (attitude BETWEEN 1 AND 5),
  comment        TEXT NOT NULL DEFAULT '',
  service_name   TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- KOMUNIKASI & MEDIA
-- ------------------------------------------------------------

CREATE TABLE messages (
  id         TEXT PRIMARY KEY,      -- msg_xxx
  booking_id TEXT REFERENCES bookings(id) ON DELETE CASCADE,
  job_id     TEXT REFERENCES jobs(id) ON DELETE CASCADE,
  sender_id  TEXT REFERENCES users(id) ON DELETE SET NULL,
  body       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE notifications (
  id         TEXT PRIMARY KEY,      -- ntf_xxx
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      TEXT NOT NULL,
  body       TEXT NOT NULL DEFAULT '',
  href       TEXT,
  read       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE media (
  id            TEXT PRIMARY KEY,   -- med_xxx
  owner_id      TEXT REFERENCES users(id) ON DELETE SET NULL,
  technician_id TEXT REFERENCES technician_profiles(id) ON DELETE CASCADE,
  booking_id    TEXT REFERENCES bookings(id) ON DELETE CASCADE,
  job_id        TEXT REFERENCES jobs(id) ON DELETE CASCADE,
  kind          TEXT NOT NULL DEFAULT 'photo'
                CHECK (kind IN ('photo','gallery','document','ktp','selfie','certificate')),
  url           TEXT,               -- /uploads/xxx (disajikan nginx dari VPS)
  label         TEXT,
  meta          JSONB NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE verification_documents (
  id            TEXT PRIMARY KEY,   -- vrf_xxx
  technician_id TEXT NOT NULL REFERENCES technician_profiles(id) ON DELETE CASCADE,
  doc_type      TEXT NOT NULL CHECK (doc_type IN ('ktp','selfie','certificate','other')),
  url           TEXT,
  status        TEXT NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending','approved','rejected')),
  note          TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- LAIN-LAIN
-- ------------------------------------------------------------

CREATE TABLE favorites (
  customer_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  technician_id TEXT NOT NULL REFERENCES technician_profiles(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (customer_id, technician_id)
);

-- Settings fleksibel (komisi, lead fee, dst) — jangan hard-code model bisnis
CREATE TABLE settings (
  key   TEXT PRIMARY KEY,
  value JSONB NOT NULL
);

CREATE TABLE promotions (
  id          TEXT PRIMARY KEY,     -- prm_xxx
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  active      BOOLEAN NOT NULL DEFAULT TRUE,
  starts_at   TIMESTAMPTZ,
  ends_at     TIMESTAMPTZ
);

CREATE TABLE coupons (
  id            TEXT PRIMARY KEY,   -- cpn_xxx
  code          TEXT UNIQUE NOT NULL,
  discount_type TEXT NOT NULL DEFAULT 'percent' CHECK (discount_type IN ('percent','amount')),
  discount_value INT NOT NULL,
  active        BOOLEAN NOT NULL DEFAULT TRUE,
  max_uses      INT,
  used_count    INT NOT NULL DEFAULT 0,
  expires_at    TIMESTAMPTZ
);

-- ------------------------------------------------------------
-- INDEXES
-- ------------------------------------------------------------

CREATE INDEX idx_services_category      ON services(category_id);
CREATE INDEX idx_tech_status            ON technician_profiles(status);
CREATE INDEX idx_tech_rating            ON technician_profiles(rating DESC);
CREATE INDEX idx_tech_areas_area        ON technician_areas(area_id);
CREATE INDEX idx_tech_services_service  ON technician_services(service_id);
CREATE INDEX idx_bookings_customer      ON bookings(customer_id);
CREATE INDEX idx_bookings_technician    ON bookings(technician_id);
CREATE INDEX idx_bookings_status        ON bookings(status);
CREATE INDEX idx_bookings_created       ON bookings(created_at DESC);
CREATE INDEX idx_bsh_booking            ON booking_status_history(booking_id);
CREATE INDEX idx_reviews_technician     ON reviews(technician_id);
CREATE INDEX idx_jobs_status            ON jobs(status);
CREATE INDEX idx_quotes_job             ON quotes(job_id);
CREATE INDEX idx_notifications_user     ON notifications(user_id, read);
CREATE INDEX idx_media_technician       ON media(technician_id);
