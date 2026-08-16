-- ============================================================
-- SAMUA JASA — seed / demo data
-- Data fiktif namun realistis untuk Manado. Bukan data pribadi
-- orang sungguhan. Jalankan SETELAH schema.sql.
-- Password: customer/teknisi = demo1234, admin = admin1234
-- ============================================================

BEGIN;

-- ---------------- AREAS (Kecamatan Kota Manado) ----------------
INSERT INTO service_areas (id, slug, name, city, lat, lng, active, sort) VALUES
('area_manado',    'manado',             'Kota Manado (Semua Area)', 'Manado', 1.4748, 124.8421, TRUE, 1),
('area_malalayang','malalayang',         'Malalayang',               'Manado', 1.4405, 124.7930, TRUE, 2),
('area_sario',     'sario',              'Sario',                    'Manado', 1.4655, 124.8330, TRUE, 3),
('area_wanea',     'wanea',              'Wanea',                    'Manado', 1.4590, 124.8480, TRUE, 4),
('area_tikala',    'tikala',             'Tikala',                   'Manado', 1.4780, 124.8600, TRUE, 5),
('area_wenang',    'wenang',             'Wenang',                   'Manado', 1.4870, 124.8410, TRUE, 6),
('area_mapanget',  'mapanget',           'Mapanget',                 'Manado', 1.5470, 124.9100, TRUE, 7),
('area_singkil',   'singkil',            'Singkil',                  'Manado', 1.5050, 124.8500, TRUE, 8),
('area_tuminting', 'tuminting',          'Tuminting',                'Manado', 1.5130, 124.8330, TRUE, 9),
('area_bunaken',   'bunaken',            'Bunaken',                  'Manado', 1.6200, 124.8300, TRUE, 10),
('area_bunaken_kep','bunaken-kepulauan', 'Bunaken Kepulauan',        'Manado', 1.6230, 124.7580, TRUE, 11);

-- ---------------- CATEGORIES (listrik = launch pertama) ----------------
INSERT INTO service_categories (id, slug, name, icon, description, active, sort) VALUES
('cat_listrik',   'listrik',    'Listrik',          '⚡', 'Teknisi listrik untuk rumah, kos, toko & kantor.', TRUE, 1),
('cat_ac',        'ac',         'AC',               '❄️', 'Cuci, isi freon, service & pasang AC.',            FALSE, 2),
('cat_plumbing',  'plumbing',   'Plumbing',         '🚰', 'Perbaikan keran, pipa bocor, saluran mampet.',     FALSE, 3),
('cat_cleaning',  'cleaning',   'Cleaning',         '🧹', 'Cleaning service rumah, kos & kantor.',            FALSE, 4),
('cat_cctv',      'cctv',       'CCTV',             '📹', 'Pemasangan & perawatan CCTV.',                     FALSE, 5),
('cat_elektronik','elektronik', 'Elektronik',       '🔧', 'Service TV, mesin cuci, kulkas & elektronik lain.',FALSE, 6),
('cat_renovasi',  'renovasi',   'Renovasi',         '🏠', 'Renovasi & perbaikan rumah.',                      FALSE, 7),
('cat_cat',       'pengecatan', 'Pengecatan',       '🎨', 'Pengecatan rumah, kos & ruko.',                    FALSE, 8),
('cat_pompa',     'pompa-air',  'Pompa Air',        '🚿', 'Service & pemasangan pompa air.',                  FALSE, 9),
('cat_furniture', 'furniture',  'Furniture',        '🪑', 'Perakitan & perbaikan furniture.',                 FALSE, 10);

-- ---------------- SERVICES (kategori Listrik) ----------------
INSERT INTO services (id, category_id, slug, name, description, price_model, price, unit, emergency, sort) VALUES
('svc_listrik_mati',   'cat_listrik', 'perbaikan-listrik-mati',    'Perbaikan Listrik Mati',        'Penanganan listrik padam sebagian atau seluruh rumah/bangunan.',       'starting', 100000, 'per kunjungan', TRUE,  1),
('svc_korsleting',     'cat_listrik', 'perbaikan-korsleting',      'Perbaikan Korsleting',          'Pencarian titik korslet dan perbaikan jalur kabel bermasalah.',        'starting', 150000, 'per kunjungan', TRUE,  2),
('svc_stop_kontak',    'cat_listrik', 'pasang-stop-kontak',        'Pemasangan Stop Kontak',        'Pasang stop kontak baru atau ganti yang rusak.',                        'fixed',    75000,  'per titik',     FALSE, 3),
('svc_saklar',         'cat_listrik', 'pasang-saklar',             'Pemasangan Saklar',             'Pasang atau ganti saklar tunggal/ganda.',                               'fixed',    65000,  'per titik',     FALSE, 4),
('svc_lampu',          'cat_listrik', 'pasang-lampu',              'Pemasangan Lampu',              'Pasang lampu plafon, downlight, atau ganti fitting.',                   'fixed',    50000,  'per titik',     FALSE, 5),
('svc_lampu_rumah',    'cat_listrik', 'instalasi-lampu-rumah',     'Instalasi Lampu Rumah',         'Instalasi titik lampu satu rumah, termasuk jalur kabel.',               'starting', 250000, 'per proyek',    FALSE, 6),
('svc_lampu_taman',    'cat_listrik', 'instalasi-lampu-taman',     'Instalasi Lampu Taman',         'Instalasi lampu taman & outdoor, termasuk kabel tanam.',                'starting', 250000, 'per proyek',    FALSE, 7),
('svc_instalasi_rumah','cat_listrik', 'instalasi-listrik-rumah',   'Instalasi Listrik Rumah',       'Instalasi listrik rumah baru atau penggantian instalasi lama.',         'quote',    NULL,   NULL,            FALSE, 8),
('svc_instalasi_toko', 'cat_listrik', 'instalasi-listrik-toko',    'Instalasi Listrik Toko',        'Instalasi listrik untuk toko, cafe, dan tempat usaha.',                 'quote',    NULL,   NULL,            FALSE, 9),
('svc_instalasi_kantor','cat_listrik','instalasi-listrik-kantor',  'Instalasi Listrik Kantor',      'Instalasi listrik kantor termasuk pembagian beban.',                    'quote',    NULL,   NULL,            FALSE, 10),
('svc_instalasi_kos',  'cat_listrik', 'instalasi-listrik-kos',     'Instalasi Listrik Kos',         'Instalasi listrik kos-kosan per kamar, termasuk meteran pembagi.',      'quote',    NULL,   NULL,            FALSE, 11),
('svc_tambah_titik',   'cat_listrik', 'tambah-titik-listrik',      'Penambahan Titik Listrik',      'Tambah titik stop kontak/lampu dari jalur yang sudah ada.',             'fixed',    125000, 'per titik',     FALSE, 12),
('svc_mcb',            'cat_listrik', 'instalasi-mcb',             'Instalasi MCB',                 'Pasang atau ganti MCB, termasuk MCB sering turun.',                     'fixed',    175000, 'per unit',      FALSE, 13),
('svc_panel',          'cat_listrik', 'perbaikan-panel-listrik',   'Perbaikan Panel Listrik',       'Perbaikan & penataan panel listrik rumah atau usaha.',                  'starting', 200000, 'per kunjungan', FALSE, 14),
('svc_grounding',      'cat_listrik', 'instalasi-grounding',       'Instalasi Grounding',           'Pemasangan grounding untuk keamanan instalasi.',                        'starting', 350000, 'per proyek',    FALSE, 15),
('svc_pemeriksaan',    'cat_listrik', 'pemeriksaan-instalasi',     'Pemeriksaan Instalasi Listrik', 'Audit menyeluruh kondisi instalasi & rekomendasi perbaikan.',           'fixed',    150000, 'per kunjungan', FALSE, 16),
('svc_renovasi',       'cat_listrik', 'instalasi-listrik-renovasi','Instalasi Listrik Renovasi',    'Penyesuaian instalasi listrik untuk renovasi rumah/ruko.',              'quote',    NULL,   NULL,            FALSE, 17),
('svc_emergency',      'cat_listrik', 'emergency-listrik',         'Emergency Listrik 24 Jam',      'Panggilan darurat: listrik mati total, korsleting, kabel terbakar.',    'starting', 200000, 'per kunjungan', TRUE,  18);

-- ---------------- USERS ----------------
-- password demo1234 : scrypt$fc685439c14ee63375823000be020c89$cd5010fefbe1a4bd48ead0b5daeb9cac91155a737ee8882726d7a358fb77016d677ce4217ebb48581f5f09fcfd84ca76736ec46fa5786b1fe10bf09600c60353
-- password admin1234: scrypt$32f7133ccedbb80fc640b54f5f025227$2c14e9ecd3a383bf02fcfdb11806e8a01f26c01773833d1038f8ac2287f3fb4924e9c5d300b5060b6c1c1eef0274b82db77c3df6c3db2548ff83674441ff3b59
INSERT INTO users (id, role, name, email, phone, password_hash, avatar_color, created_at) VALUES
('usr_admin',    'admin',      'Admin Samua Jasa', 'admin@samuajasa.id',         '6281244000100', 'scrypt$32f7133ccedbb80fc640b54f5f025227$2c14e9ecd3a383bf02fcfdb11806e8a01f26c01773833d1038f8ac2287f3fb4924e9c5d300b5060b6c1c1eef0274b82db77c3df6c3db2548ff83674441ff3b59', '#F97316', '2026-01-05'),
('usr_customer', 'customer',   'Rudi Sumual',      'customer@demo.samuajasa.id', '6281244000201', 'scrypt$fc685439c14ee63375823000be020c89$cd5010fefbe1a4bd48ead0b5daeb9cac91155a737ee8882726d7a358fb77016d677ce4217ebb48581f5f09fcfd84ca76736ec46fa5786b1fe10bf09600c60353', '#22C55E', '2026-05-12'),
('usr_t_andi',   'technician', 'Andi Mamahit',     'teknisi@demo.samuajasa.id',  '6281244001001', 'scrypt$fc685439c14ee63375823000be020c89$cd5010fefbe1a4bd48ead0b5daeb9cac91155a737ee8882726d7a358fb77016d677ce4217ebb48581f5f09fcfd84ca76736ec46fa5786b1fe10bf09600c60353', '#FACC15', '2024-03-10'),
('usr_t_ronald', 'technician', 'Ronald Tumbelaka', 'ronald@samuajasa.id',        '6281244001002', 'scrypt$fc685439c14ee63375823000be020c89$cd5010fefbe1a4bd48ead0b5daeb9cac91155a737ee8882726d7a358fb77016d677ce4217ebb48581f5f09fcfd84ca76736ec46fa5786b1fe10bf09600c60353', '#38BDF8', '2024-06-02'),
('usr_t_john',   'technician', 'John Kaunang',     'john@samuajasa.id',          '6281244001003', 'scrypt$fc685439c14ee63375823000be020c89$cd5010fefbe1a4bd48ead0b5daeb9cac91155a737ee8882726d7a358fb77016d677ce4217ebb48581f5f09fcfd84ca76736ec46fa5786b1fe10bf09600c60353', '#A78BFA', '2024-09-15'),
('usr_t_steven', 'technician', 'Steven Rumondor',  'steven@samuajasa.id',        '6281244001004', 'scrypt$fc685439c14ee63375823000be020c89$cd5010fefbe1a4bd48ead0b5daeb9cac91155a737ee8882726d7a358fb77016d677ce4217ebb48581f5f09fcfd84ca76736ec46fa5786b1fe10bf09600c60353', '#F472B6', '2024-04-20'),
('usr_t_michael','technician', 'Michael Lengkong', 'michael@samuajasa.id',       '6281244001005', 'scrypt$fc685439c14ee63375823000be020c89$cd5010fefbe1a4bd48ead0b5daeb9cac91155a737ee8882726d7a358fb77016d677ce4217ebb48581f5f09fcfd84ca76736ec46fa5786b1fe10bf09600c60353', '#34D399', '2025-02-11'),
('usr_t_denny',  'technician', 'Denny Wowor',      'denny@samuajasa.id',         '6281244001006', 'scrypt$fc685439c14ee63375823000be020c89$cd5010fefbe1a4bd48ead0b5daeb9cac91155a737ee8882726d7a358fb77016d677ce4217ebb48581f5f09fcfd84ca76736ec46fa5786b1fe10bf09600c60353', '#FB923C', '2024-11-03'),
('usr_t_rifky',  'technician', 'Rifky Mokodompit', 'rifky@samuajasa.id',         '6281244001007', 'scrypt$fc685439c14ee63375823000be020c89$cd5010fefbe1a4bd48ead0b5daeb9cac91155a737ee8882726d7a358fb77016d677ce4217ebb48581f5f09fcfd84ca76736ec46fa5786b1fe10bf09600c60353', '#60A5FA', '2024-07-08'),
('usr_t_alfa',   'technician', 'Alfa Pangemanan',  'alfa@samuajasa.id',          '6281244001008', 'scrypt$fc685439c14ee63375823000be020c89$cd5010fefbe1a4bd48ead0b5daeb9cac91155a737ee8882726d7a358fb77016d677ce4217ebb48581f5f09fcfd84ca76736ec46fa5786b1fe10bf09600c60353', '#4ADE80', '2025-06-19'),
('usr_t_brian',  'technician', 'Brian Sondakh',    'brian@samuajasa.id',         '6281244001009', 'scrypt$fc685439c14ee63375823000be020c89$cd5010fefbe1a4bd48ead0b5daeb9cac91155a737ee8882726d7a358fb77016d677ce4217ebb48581f5f09fcfd84ca76736ec46fa5786b1fe10bf09600c60353', '#FBBF24', '2024-10-25'),
('usr_t_chris',  'technician', 'Christian Waworuntu','christian@samuajasa.id',   '6281244001010', 'scrypt$fc685439c14ee63375823000be020c89$cd5010fefbe1a4bd48ead0b5daeb9cac91155a737ee8882726d7a358fb77016d677ce4217ebb48581f5f09fcfd84ca76736ec46fa5786b1fe10bf09600c60353', '#E879F9', '2026-08-10');

INSERT INTO customer_profiles (user_id, default_address, area_id, landmark) VALUES
('usr_customer', 'Jl. Wolter Monginsidi No. 88, Malalayang', 'area_malalayang', 'Dekat Kampus Unsrat, pagar hijau');

-- ---------------- TECHNICIAN PROFILES ----------------
INSERT INTO technician_profiles
(id, user_id, slug, business_name, bio, specialties, starting_price, whatsapp, work_hours, base_area_id,
 verified, status, available, emergency, featured, plan, rating, review_count, jobs_done, response_time_min, experience_years, joined_at) VALUES
('tech_andi', 'usr_t_andi', 'andi-electrical', 'Andi Electrical',
 'Spesialis instalasi listrik rumah dan commercial. Melayani area Manado sejak 2016 — pengerjaan rapi, garansi 30 hari untuk semua pemasangan.',
 '{"Instalasi rumah","Panel listrik","MCB","Lampu","Stop kontak","Grounding"}',
 100000, '6281244001001', '07.00 - 21.00 WITA', 'area_malalayang',
 TRUE, 'verified', TRUE, TRUE, TRUE, 'premium', 4.9, 118, 287, 10, 8, '2024-03-10'),

('tech_manado_electric', 'usr_t_ronald', 'manado-electric', 'Manado Electric',
 'Tim teknisi listrik untuk kebutuhan rumah dan bisnis: toko, cafe, kantor. Terbiasa menangani instalasi baru dan penataan panel.',
 '{"Instalasi toko & kantor","Panel listrik","Instalasi baru","Penambahan daya"}',
 125000, '6281244001002', '08.00 - 20.00 WITA', 'area_wenang',
 TRUE, 'verified', TRUE, TRUE, TRUE, 'pro', 4.8, 87, 214, 15, 6, '2024-06-02'),

('tech_john', 'usr_t_john', 'john-teknik', 'John Teknik',
 'Teknisi listrik panggilan untuk perbaikan harian: listrik mati, MCB turun, ganti saklar & stop kontak. Datang tepat waktu.',
 '{"Perbaikan listrik","MCB","Saklar & stop kontak","Lampu"}',
 100000, '6281244001003', '08.00 - 18.00 WITA', 'area_wanea',
 TRUE, 'verified', FALSE, FALSE, FALSE, 'pro', 4.7, 64, 156, 20, 5, '2024-09-15'),

('tech_kawanua', 'usr_t_steven', 'kawanua-listrik', 'Kawanua Listrik',
 'Melayani Manado bagian utara: Mapanget, Singkil, Tuminting. Spesialis instalasi kos-kosan dan perumahan baru.',
 '{"Instalasi kos","Instalasi perumahan","Tambah titik","Emergency"}',
 150000, '6281244001004', '07.00 - 22.00 WITA', 'area_mapanget',
 TRUE, 'verified', TRUE, TRUE, TRUE, 'pro', 4.9, 76, 198, 12, 7, '2024-04-20'),

('tech_torang', 'usr_t_michael', 'torang-listrik', 'Torang Listrik',
 'Jasa listrik harian area Malalayang. Harga bersahabat, hasil rapi. Torang siap bantu!',
 '{"Perbaikan listrik","Pasang lampu","Stop kontak"}',
 90000, '6281244001005', '08.00 - 20.00 WITA', 'area_malalayang',
 TRUE, 'verified', TRUE, FALSE, FALSE, 'free', 4.6, 31, 89, 25, 3, '2025-02-11'),

('tech_berkat', 'usr_t_denny', 'berkat-jaya-elektrik', 'Berkat Jaya Elektrik',
 'Teknisi listrik & emergency call area Tikala dan Singkil. Terbiasa menangani korsleting dan instalasi lama.',
 '{"Korsleting","Emergency","Perbaikan instalasi lama","Grounding"}',
 110000, '6281244001006', '24 jam (emergency)', 'area_tikala',
 TRUE, 'verified', TRUE, TRUE, FALSE, 'free', 4.7, 45, 121, 18, 4, '2024-11-03'),

('tech_sulut_power', 'usr_t_rifky', 'sulut-power-teknik', 'Sulut Power Teknik',
 'Instalasi dan perawatan listrik untuk bisnis: ruko, minimarket, kantor. Sertifikat teknisi & alat ukur lengkap.',
 '{"Instalasi bisnis","Panel & pembagian beban","Pemeriksaan instalasi","Grounding"}',
 130000, '6281244001007', '08.00 - 20.00 WITA', 'area_wenang',
 TRUE, 'verified', TRUE, FALSE, FALSE, 'pro', 4.8, 59, 176, 15, 6, '2024-07-08'),

('tech_cahaya', 'usr_t_alfa', 'cahaya-manado-teknik', 'Cahaya Manado Teknik',
 'Teknisi muda area Singkil & Tuminting. Melayani perbaikan listrik rumahan dengan harga terjangkau.',
 '{"Perbaikan listrik","Pasang lampu","Saklar"}',
 85000, '6281244001008', '09.00 - 18.00 WITA', 'area_singkil',
 TRUE, 'verified', FALSE, FALSE, FALSE, 'free', 4.5, 18, 67, 30, 2, '2025-06-19'),

('tech_mapanget_jaya', 'usr_t_brian', 'elektrik-mapanget-jaya', 'Elektrik Mapanget Jaya',
 'Melayani Mapanget & sekitar bandara. Instalasi rumah subsidi, tambah titik, dan emergency.',
 '{"Instalasi perumahan","Tambah titik","Emergency","MCB"}',
 120000, '6281244001009', '07.30 - 21.00 WITA', 'area_mapanget',
 TRUE, 'verified', TRUE, TRUE, FALSE, 'free', 4.7, 41, 132, 20, 5, '2024-10-25'),

('tech_nyala', 'usr_t_chris', 'nyala-terang-service', 'Nyala Terang Service',
 'Teknisi listrik area Sario & Wenang. Baru bergabung di Samua Jasa — berpengalaman 4 tahun di kontraktor listrik.',
 '{"Instalasi rumah","Pasang lampu","Stop kontak"}',
 95000, '6281244001010', '08.00 - 20.00 WITA', 'area_sario',
 FALSE, 'pending', TRUE, FALSE, FALSE, 'free', 0, 0, 12, 30, 4, '2026-08-10');

-- ---------------- TECHNICIAN AREAS ----------------
INSERT INTO technician_areas (technician_id, area_id) VALUES
('tech_andi','area_malalayang'),('tech_andi','area_wanea'),('tech_andi','area_sario'),
('tech_manado_electric','area_wenang'),('tech_manado_electric','area_sario'),('tech_manado_electric','area_wanea'),
('tech_john','area_wanea'),('tech_john','area_tikala'),
('tech_kawanua','area_mapanget'),('tech_kawanua','area_singkil'),('tech_kawanua','area_tuminting'),
('tech_torang','area_malalayang'),
('tech_berkat','area_tikala'),('tech_berkat','area_singkil'),
('tech_sulut_power','area_wenang'),('tech_sulut_power','area_wanea'),
('tech_cahaya','area_singkil'),('tech_cahaya','area_tuminting'),
('tech_mapanget_jaya','area_mapanget'),
('tech_nyala','area_sario'),('tech_nyala','area_wenang'),('tech_nyala','area_wanea');

-- ---------------- TECHNICIAN SERVICES ----------------
INSERT INTO technician_services (technician_id, service_id) VALUES
('tech_andi','svc_listrik_mati'),('tech_andi','svc_korsleting'),('tech_andi','svc_stop_kontak'),('tech_andi','svc_saklar'),('tech_andi','svc_lampu'),('tech_andi','svc_lampu_rumah'),('tech_andi','svc_instalasi_rumah'),('tech_andi','svc_tambah_titik'),('tech_andi','svc_mcb'),('tech_andi','svc_panel'),('tech_andi','svc_grounding'),('tech_andi','svc_emergency'),
('tech_manado_electric','svc_instalasi_toko'),('tech_manado_electric','svc_instalasi_kantor'),('tech_manado_electric','svc_instalasi_rumah'),('tech_manado_electric','svc_panel'),('tech_manado_electric','svc_tambah_titik'),('tech_manado_electric','svc_listrik_mati'),('tech_manado_electric','svc_mcb'),('tech_manado_electric','svc_emergency'),
('tech_john','svc_listrik_mati'),('tech_john','svc_mcb'),('tech_john','svc_saklar'),('tech_john','svc_stop_kontak'),('tech_john','svc_lampu'),
('tech_kawanua','svc_instalasi_kos'),('tech_kawanua','svc_instalasi_rumah'),('tech_kawanua','svc_tambah_titik'),('tech_kawanua','svc_listrik_mati'),('tech_kawanua','svc_emergency'),('tech_kawanua','svc_lampu_rumah'),
('tech_torang','svc_listrik_mati'),('tech_torang','svc_lampu'),('tech_torang','svc_stop_kontak'),('tech_torang','svc_saklar'),
('tech_berkat','svc_korsleting'),('tech_berkat','svc_emergency'),('tech_berkat','svc_listrik_mati'),('tech_berkat','svc_grounding'),('tech_berkat','svc_pemeriksaan'),
('tech_sulut_power','svc_instalasi_toko'),('tech_sulut_power','svc_instalasi_kantor'),('tech_sulut_power','svc_panel'),('tech_sulut_power','svc_pemeriksaan'),('tech_sulut_power','svc_grounding'),('tech_sulut_power','svc_renovasi'),
('tech_cahaya','svc_listrik_mati'),('tech_cahaya','svc_lampu'),('tech_cahaya','svc_saklar'),
('tech_mapanget_jaya','svc_instalasi_rumah'),('tech_mapanget_jaya','svc_tambah_titik'),('tech_mapanget_jaya','svc_emergency'),('tech_mapanget_jaya','svc_mcb'),('tech_mapanget_jaya','svc_listrik_mati'),
('tech_nyala','svc_instalasi_rumah'),('tech_nyala','svc_lampu'),('tech_nyala','svc_stop_kontak');

-- ---------------- AVAILABILITY (contoh: Andi & Kawanua) ----------------
INSERT INTO technician_availability (technician_id, day_of_week, start_time, end_time) VALUES
('tech_andi',1,'07:00','21:00'),('tech_andi',2,'07:00','21:00'),('tech_andi',3,'07:00','21:00'),
('tech_andi',4,'07:00','21:00'),('tech_andi',5,'07:00','21:00'),('tech_andi',6,'07:00','21:00'),
('tech_kawanua',0,'09:00','17:00'),('tech_kawanua',1,'07:00','22:00'),('tech_kawanua',2,'07:00','22:00'),
('tech_kawanua',3,'07:00','22:00'),('tech_kawanua',4,'07:00','22:00'),('tech_kawanua',5,'07:00','22:00'),('tech_kawanua',6,'07:00','22:00');

-- ---------------- REVIEWS ----------------
INSERT INTO reviews (id, technician_id, customer_id, customer_name, rating, punctuality, quality, price_fairness, attitude, comment, service_name, created_at) VALUES
('rev_01','tech_andi', NULL,'Meiske L.',      5,5,5,5,5,'Kerja cepat dan rapi. Listrik rumah yang tadinya sering jeglek sekarang aman. Recommended!','Perbaikan Listrik Mati','2026-07-02'),
('rev_02','tech_andi', NULL,'Ronny T.',       5,5,5,4,5,'Pemasangan panel baru untuk ruko, hasilnya profesional. Dijelaskan juga cara pembagian bebannya.','Perbaikan Panel Listrik','2026-06-18'),
('rev_03','tech_andi', NULL,'Gloria S.',      5,4,5,5,5,'Pasang 6 titik lampu + grounding, satu hari selesai. Harganya sesuai kesepakatan awal.','Instalasi Lampu Rumah','2026-05-30'),
('rev_04','tech_andi', NULL,'Fredrik M.',     4,4,5,4,5,'Datang agak telat 20 menit tapi hasil kerja bagus dan bersih. Tetap puas.','Pemasangan Stop Kontak','2026-08-01'),
('rev_05','tech_manado_electric', NULL,'Stella K.', 5,5,5,4,5,'Instalasi listrik cafe kami dikerjakan tim yang rapi, kabel tertata semua di duct.','Instalasi Listrik Toko','2026-07-11'),
('rev_06','tech_manado_electric', NULL,'Yulius P.', 5,5,4,4,5,'MCB sering turun, ternyata beban tidak seimbang. Langsung dibenahi, sekarang normal.','Instalasi MCB','2026-06-25'),
('rev_07','tech_manado_electric', NULL,'Vanda R.',  4,4,5,4,4,'Pengerjaan bagus walau jadwal sempat digeser sehari. Komunikasi lancar via WA.','Instalasi Listrik Kantor','2026-05-14'),
('rev_08','tech_john', NULL,'Chandra W.',     5,5,5,5,5,'Listrik mati jam 8 malam, jam 9 sudah menyala lagi. Terima kasih!','Perbaikan Listrik Mati','2026-07-20'),
('rev_09','tech_john', NULL,'Debby M.',       4,5,4,4,5,'Ganti saklar dan stop kontak 4 titik, kerjanya cepat.','Pemasangan Saklar','2026-06-08'),
('rev_10','tech_kawanua', NULL,'Hengky R.',   5,5,5,5,5,'Instalasi listrik kos 8 kamar, tiap kamar ada MCB sendiri. Sangat puas, torang rekomendasikan!','Instalasi Listrik Kos','2026-07-28'),
('rev_11','tech_kawanua', NULL,'Maya S.',     5,5,5,4,5,'Tambah 5 titik listrik untuk dapur dan garasi. Rapi dan aman.','Penambahan Titik Listrik','2026-06-30'),
('rev_12','tech_kawanua', NULL,'Ferry L.',    5,4,5,5,5,'Emergency malam-malam korsleting, 30 menit sudah sampai. Mantap!','Emergency Listrik 24 Jam','2026-08-05'),
('rev_13','tech_torang', NULL,'Selvi T.',     5,5,4,5,5,'Harga bersahabat, pengerjaan cepat. Cocok untuk perbaikan kecil di rumah.','Pemasangan Lampu','2026-07-15'),
('rev_14','tech_berkat', NULL,'Robby K.',     5,5,5,4,5,'Korsleting di plafon ketemu dan dibereskan dengan cepat. Dikasih saran pencegahan juga.','Perbaikan Korsleting','2026-07-07'),
('rev_15','tech_berkat', NULL,'Lina W.',      4,4,5,4,4,'Pemeriksaan instalasi rumah tua, laporannya detail. Jadi tahu bagian mana yang harus diganti.','Pemeriksaan Instalasi Listrik','2026-06-12'),
('rev_16','tech_sulut_power', NULL,'Denny S.',5,5,5,4,5,'Penataan panel minimarket + grounding. Kerja profesional, ada alat ukurnya lengkap.','Perbaikan Panel Listrik','2026-07-22'),
('rev_17','tech_sulut_power', NULL,'Grace P.',5,5,5,5,5,'Instalasi kantor 12 titik kerja plus jaringan stop kontak lantai. Hasil memuaskan.','Instalasi Listrik Kantor','2026-06-05'),
('rev_18','tech_cahaya', NULL,'Alden M.',     4,4,4,5,5,'Teknisi muda yang sopan, harga paling terjangkau. Pasang lampu 3 titik beres.','Pemasangan Lampu','2026-07-18'),
('rev_19','tech_mapanget_jaya', NULL,'Novi R.',5,5,5,4,5,'Instalasi rumah subsidi type 36, seminggu selesai termasuk grounding. Terima kasih!','Instalasi Listrik Rumah','2026-07-25'),
('rev_20','tech_mapanget_jaya', NULL,'Jimmy T.',4,4,5,4,4,'MCB turun terus akhirnya ketahuan penyebabnya pompa air. Dibenahi tuntas.','Instalasi MCB','2026-06-20');

-- ---------------- BOOKINGS + HISTORY ----------------
INSERT INTO bookings (id, code, customer_id, customer_name, customer_phone, technician_id, category_id, service_id, need, description, address, area_id, landmark, schedule_type, schedule_date, schedule_time, status, emergency, price_estimate, final_price, payment_method, created_at, updated_at) VALUES
('bkg_1001','SJ-1001','usr_customer','Rudi Sumual','6281244000201','tech_andi','cat_listrik','svc_listrik_mati','Listrik mati',
 'Listrik kamar mati tetapi ruangan lain menyala. Sudah cek MCB tidak turun.',
 'Jl. Wolter Monginsidi No. 88, Malalayang','area_malalayang','Dekat Kampus Unsrat, pagar hijau',
 'date','2026-08-01','10:00','reviewed',FALSE,100000,150000,'cash','2026-07-31','2026-08-01'),

('bkg_1002','SJ-1002','usr_customer','Rudi Sumual','6281244000201','tech_kawanua','cat_listrik','svc_lampu','Pasang lampu',
 'Pasang 4 titik downlight di ruang tamu, lampu sudah dibeli sendiri.',
 'Jl. Wolter Monginsidi No. 88, Malalayang','area_malalayang','Dekat Kampus Unsrat, pagar hijau',
 'date','2026-08-14','14:00','completed',FALSE,200000,200000,'qris','2026-08-13','2026-08-14'),

('bkg_1003','SJ-1003','usr_customer','Rudi Sumual','6281244000201','tech_manado_electric','cat_listrik','svc_tambah_titik','Tambah titik listrik',
 'Tambah 2 stop kontak di dapur untuk kulkas dan rice cooker.',
 'Jl. Wolter Monginsidi No. 88, Malalayang','area_malalayang','Dekat Kampus Unsrat, pagar hijau',
 'tomorrow','2026-08-17','09:00','scheduled',FALSE,250000,NULL,NULL,'2026-08-15','2026-08-16'),

('bkg_1004','SJ-1004',NULL,'Stella Kojongian','6281244000305','tech_andi','cat_listrik','svc_mcb','MCB sering turun',
 'MCB turun terus setiap pakai AC dan pompa air bersamaan.',
 'Jl. Sam Ratulangi No. 12, Wanea','area_wanea','Sebelah apotek',
 'today','2026-08-16','13:00','working',FALSE,175000,NULL,NULL,'2026-08-16','2026-08-16'),

('bkg_1005','SJ-1005',NULL,'Fredrik Mandagi','6281244000411','tech_berkat','cat_listrik','svc_emergency','Korsleting',
 'Ada bau kabel terbakar dari meteran, listrik sudah dimatikan. BUTUH CEPAT.',
 'Jl. Pomorow Lingkungan III, Tikala','area_tikala','Rumah cat biru dekat gereja',
 'asap',NULL,NULL,'on_the_way',TRUE,200000,NULL,NULL,'2026-08-16','2026-08-16'),

('bkg_1006','SJ-1006','usr_customer','Rudi Sumual','6281244000201','tech_john','cat_listrik','svc_saklar','Pasang saklar',
 'Ganti saklar lampu teras yang sudah longgar.',
 'Jl. Wolter Monginsidi No. 88, Malalayang','area_malalayang',NULL,
 'date','2026-08-10','16:00','cancelled',FALSE,65000,NULL,NULL,'2026-08-09','2026-08-09');

INSERT INTO booking_status_history (id, booking_id, status, note, created_at) VALUES
('bsh_01','bkg_1001','requested','Booking dibuat','2026-07-31 09:12+08'),
('bsh_02','bkg_1001','accepted','Teknisi menerima pesanan','2026-07-31 09:40+08'),
('bsh_03','bkg_1001','scheduled','Dijadwalkan 1 Agu 10:00','2026-07-31 09:41+08'),
('bsh_04','bkg_1001','completed','Pekerjaan selesai, jalur kabel kamar diganti','2026-08-01 11:30+08'),
('bsh_05','bkg_1001','reviewed','Customer memberi ulasan','2026-08-01 19:05+08'),
('bsh_06','bkg_1002','requested','Booking dibuat','2026-08-13 15:20+08'),
('bsh_07','bkg_1002','accepted','Teknisi menerima pesanan','2026-08-13 15:47+08'),
('bsh_08','bkg_1002','completed','4 titik downlight terpasang','2026-08-14 16:10+08'),
('bsh_09','bkg_1003','requested','Booking dibuat','2026-08-15 20:02+08'),
('bsh_10','bkg_1003','accepted','Teknisi menerima pesanan','2026-08-15 20:31+08'),
('bsh_11','bkg_1003','scheduled','Dijadwalkan besok 09:00','2026-08-15 20:32+08'),
('bsh_12','bkg_1004','requested','Booking dibuat','2026-08-16 11:05+08'),
('bsh_13','bkg_1004','accepted','Teknisi menerima pesanan','2026-08-16 11:20+08'),
('bsh_14','bkg_1004','arrived','Teknisi tiba di lokasi','2026-08-16 13:05+08'),
('bsh_15','bkg_1004','working','Pengecekan beban & penggantian MCB','2026-08-16 13:15+08'),
('bsh_16','bkg_1005','requested','Permintaan darurat dibuat','2026-08-16 12:40+08'),
('bsh_17','bkg_1005','technician_found','Teknisi terdekat ditemukan (2.1 km)','2026-08-16 12:42+08'),
('bsh_18','bkg_1005','accepted','Teknisi menerima panggilan darurat','2026-08-16 12:44+08'),
('bsh_19','bkg_1005','on_the_way','Teknisi menuju lokasi, ETA 20 menit','2026-08-16 12:50+08'),
('bsh_20','bkg_1006','requested','Booking dibuat','2026-08-09 10:00+08'),
('bsh_21','bkg_1006','cancelled','Dibatalkan customer: sudah diperbaiki sendiri','2026-08-09 14:30+08');

INSERT INTO payments (id, booking_id, amount, method, status, commission_percent, commission_amount, created_at) VALUES
('pay_01','bkg_1001',150000,'cash','paid',15,22500,'2026-08-01 11:35+08'),
('pay_02','bkg_1002',200000,'qris','paid',15,30000,'2026-08-14 16:15+08');

-- Review untuk booking SJ-1001 (tautkan)
INSERT INTO reviews (id, booking_id, technician_id, customer_id, customer_name, rating, punctuality, quality, price_fairness, attitude, comment, service_name, created_at) VALUES
('rev_b1001','bkg_1001','tech_andi','usr_customer','Rudi Sumual',5,5,5,4,5,'Jalur kabel kamar yang putus ketemu cepat, langsung diganti. Kerja bersih, dijelaskan penyebabnya juga.','Perbaikan Listrik Mati','2026-08-01 19:05+08');

-- ---------------- JOBS + QUOTES ----------------
INSERT INTO jobs (id, customer_id, customer_name, title, category_id, description, area_id, address, budget_min, budget_max, schedule_type, schedule_date, photos_count, status, created_at) VALUES
('job_2001','usr_customer','Rudi Sumual','Instalasi 10 titik lampu untuk rumah baru','cat_listrik',
 'Rumah baru type 45 di Malalayang, butuh instalasi 10 titik lampu + 6 stop kontak. Material fitting sudah ada, kabel belum.',
 'area_malalayang','Perumahan Griya Malalayang Blok C',500000,1000000,'date','2026-08-20',3,'open','2026-08-15'),
('job_2002',NULL,'Vivi Rantung','Instalasi listrik kos 8 kamar','cat_listrik',
 'Kos baru 8 kamar di Mapanget. Tiap kamar butuh MCB sendiri + 2 stop kontak + 1 lampu. Minta penawaran termasuk material.',
 'area_mapanget','Jl. A.A. Maramis, Mapanget',3000000,6000000,'date','2026-08-25',2,'open','2026-08-14');

INSERT INTO quotes (id, job_id, technician_id, price, duration_estimate, message, status, created_at) VALUES
('qte_01','job_2001','tech_andi',750000,'1 hari','Termasuk pemasangan kabel NYM 2x1.5 dan fitting. Garansi 30 hari.','pending','2026-08-15 18:20+08'),
('qte_02','job_2001','tech_torang',650000,'1-2 hari','Harga sudah termasuk kabel. Bisa mulai lusa.','pending','2026-08-15 19:03+08'),
('qte_03','job_2002','tech_kawanua',5200000,'4 hari','Termasuk material (kabel, MCB per kamar, stop kontak, fitting). Sudah sering kerjakan kos di Mapanget.','pending','2026-08-14 20:40+08');

-- ---------------- NOTIFICATIONS ----------------
INSERT INTO notifications (id, user_id, title, body, href, read, created_at) VALUES
('ntf_01','usr_customer','Booking SJ-1003 dijadwalkan','Manado Electric akan datang besok pukul 09:00.','/booking/bkg_1003',FALSE,'2026-08-15 20:32+08'),
('ntf_02','usr_customer','Pekerjaan SJ-1002 selesai','Konfirmasi hasil pekerjaan dan beri ulasan untuk Kawanua Listrik.','/booking/bkg_1002',FALSE,'2026-08-14 16:10+08'),
('ntf_03','usr_customer','Penawaran baru masuk','2 teknisi mengirim penawaran untuk "Instalasi 10 titik lampu".','/jobs/job_2001',TRUE,'2026-08-15 19:04+08'),
('ntf_04','usr_t_andi','Booking baru SJ-1004','MCB sering turun — Jl. Sam Ratulangi No. 12, Wanea. Hari ini 13:00.','/mitra/booking',FALSE,'2026-08-16 11:05+08'),
('ntf_05','usr_t_andi','Ulasan baru ★5','Rudi Sumual memberi ulasan 5 bintang untuk SJ-1001.','/mitra',TRUE,'2026-08-01 19:06+08'),
('ntf_06','usr_admin','Teknisi baru menunggu verifikasi','Nyala Terang Service mendaftar dan menunggu approval.','/admin/teknisi',FALSE,'2026-08-10 09:00+08');

-- ---------------- MEDIA (galeri pekerjaan) ----------------
INSERT INTO media (id, technician_id, kind, label, meta, created_at) VALUES
('med_01','tech_andi','gallery','Instalasi panel ruko 3 lantai','{"color":"#1E3A5F"}','2026-06-18'),
('med_02','tech_andi','gallery','Pemasangan 6 titik downlight','{"color":"#3B2F5B"}','2026-05-30'),
('med_03','tech_andi','gallery','Perapian instalasi rumah lama','{"color":"#14432E"}','2026-04-22'),
('med_04','tech_andi','gallery','Grounding rumah 2 lantai','{"color":"#4A3419"}','2026-03-15'),
('med_05','tech_kawanua','gallery','Instalasi kos 8 kamar Mapanget','{"color":"#153B50"}','2026-07-28'),
('med_06','tech_kawanua','gallery','Instalasi perumahan subsidi','{"color":"#3F2A45"}','2026-06-10'),
('med_07','tech_kawanua','gallery','Tambah titik dapur & garasi','{"color":"#1F3D2B"}','2026-06-30'),
('med_08','tech_manado_electric','gallery','Instalasi listrik cafe','{"color":"#402B22"}','2026-07-11'),
('med_09','tech_manado_electric','gallery','Panel kantor + pembagian beban','{"color":"#22344E"}','2026-05-14'),
('med_10','tech_manado_electric','gallery','Penataan kabel duct toko','{"color":"#2E2E4A"}','2026-04-09');

-- ---------------- VERIFICATION DOCS ----------------
INSERT INTO verification_documents (id, technician_id, doc_type, status, note, created_at) VALUES
('vrf_01','tech_andi','ktp','approved','Data sesuai','2024-03-10'),
('vrf_02','tech_andi','selfie','approved',NULL,'2024-03-10'),
('vrf_03','tech_nyala','ktp','pending','Menunggu review admin','2026-08-10'),
('vrf_04','tech_nyala','selfie','pending',NULL,'2026-08-10');

-- ---------------- FAVORITES ----------------
INSERT INTO favorites (customer_id, technician_id) VALUES
('usr_customer','tech_andi'),
('usr_customer','tech_kawanua');

-- ---------------- SETTINGS (jangan hard-code model bisnis) ----------------
INSERT INTO settings (key, value) VALUES
('commission',    '{"percent": 15}'),
('lead_fee',      '{"amount": 10000, "enabled": false}'),
('featured_fee',  '{"monthly": 150000, "enabled": true}'),
('plans',         '{"free": {"price": 0, "quota_quotes": 5}, "pro": {"price": 99000, "quota_quotes": 50}, "premium": {"price": 249000, "quota_quotes": -1}}'),
('whatsapp_admin','{"number": "6281244000100"}'),
('emergency',     '{"enabled": true, "surcharge_percent": 25}');

-- ---------------- PROMO ----------------
INSERT INTO promotions (id, title, description, active, starts_at, ends_at) VALUES
('prm_01','Promo Perkenalan Samua Jasa','Diskon 10% untuk booking pertama dengan kode SAMUA10.',TRUE,'2026-08-01','2026-09-30');

INSERT INTO coupons (id, code, discount_type, discount_value, active, max_uses, expires_at) VALUES
('cpn_01','SAMUA10','percent',10,TRUE,500,'2026-09-30');

COMMIT;
