// Data halaman landing SEO Samua Jasa — statis, tidak butuh API.
// Harga mengikuti seed layanan: stop kontak Rp75.000/titik, saklar Rp65.000,
// lampu Rp50.000, tambah titik Rp125.000, MCB Rp175.000, perbaikan listrik mati
// mulai Rp100.000, korsleting mulai Rp150.000, instalasi lampu rumah mulai
// Rp250.000, emergency 24 jam mulai Rp200.000. Instalasi penuh = survei.

export interface SeoPage {
  slug: string;
  /** H1 halaman */
  title: string;
  metaTitle: string;
  metaDescription: string;
  /** 2-3 kalimat pembuka di bawah H1 */
  intro: string;
  /** Bila diisi, listing teknisi difilter per area ini */
  areaSlug?: string;
  faqs: { q: string; a: string }[];
  keywords: string[];
}

/** Halaman SEO per kecamatan di Kota Manado. */
function areaPage(opts: {
  areaSlug: string;
  areaName: string;
  introFlavor: string;
  coverageNote: string;
}): SeoPage {
  const { areaSlug, areaName, introFlavor, coverageNote } = opts;
  return {
    slug: `jasa-listrik-${areaSlug}`,
    title: `Jasa Listrik ${areaName}, Manado — Teknisi Panggilan Terdekat`,
    metaTitle: `Jasa Listrik ${areaName} Manado — Teknisi Panggilan Terverifikasi`,
    metaDescription: `Cari teknisi listrik di ${areaName}, Manado? Teknisi terverifikasi siap panggilan ke rumah Anda. Pasang stop kontak Rp75.000, perbaikan listrik mati mulai Rp100.000. Booking mudah lewat Samua Jasa.`,
    intro: `Butuh teknisi listrik di ${areaName}? ${introFlavor} Lewat Samua Jasa, Anda bisa membandingkan rating, harga mulai, dan ulasan customer sebelum memesan — semua teknisi sudah melewati proses verifikasi.`,
    areaSlug,
    faqs: [
      {
        q: `Berapa biaya jasa listrik di ${areaName}?`,
        a: `Harga di ${areaName} sama dengan area Manado lainnya: pasang stop kontak Rp75.000 per titik, pasang saklar Rp65.000, pasang lampu Rp50.000, perbaikan listrik mati mulai Rp100.000 per kunjungan, dan tambah titik listrik Rp125.000 per titik. Tidak ada biaya tambahan khusus area selama lokasi masih di Kota Manado.`,
      },
      {
        q: `Apakah ada teknisi listrik yang melayani area ${areaName}?`,
        a: `Ada. ${coverageNote} Gunakan filter area "${areaName}" di halaman pencarian untuk melihat teknisi yang paling dekat dengan lokasi Anda.`,
      },
      {
        q: `Berapa lama teknisi sampai di ${areaName}?`,
        a: `Untuk pesanan terjadwal, teknisi datang sesuai jam yang Anda pilih. Untuk kondisi darurat (listrik mati total, korsleting), layanan emergency 24 jam mulai Rp200.000 memprioritaskan teknisi yang sedang aktif dan paling dekat dengan ${areaName} — biasanya tiba dalam hitungan menit sampai satu jam tergantung jarak dan lalu lintas.`,
      },
      {
        q: `Bagaimana cara memesan teknisi listrik di ${areaName}?`,
        a: `Buka halaman Cari Teknisi, pilih kategori Listrik dan area ${areaName}, lalu bandingkan profil teknisi. Anda bisa booking langsung dari situs (tanpa wajib membuat akun) atau chat admin lewat WhatsApp bila ingin dibantu memilih.`,
      },
      {
        q: `Apakah melayani panggilan malam hari atau hari libur di ${areaName}?`,
        a: `Sebagian teknisi menyediakan layanan darurat 24 jam dengan tarif mulai Rp200.000 per kunjungan. Di luar kondisi darurat, jam kerja umumnya pukul 07.00-21.00 WITA — cek jam layanan di profil masing-masing teknisi.`,
      },
    ],
    keywords: [
      `jasa listrik ${areaName.toLowerCase()}`,
      `teknisi listrik ${areaName.toLowerCase()}`,
      `tukang listrik ${areaName.toLowerCase()} manado`,
      `jasa listrik manado`,
    ],
  };
}

export const seoPages: SeoPage[] = [
  {
    slug: "jasa-listrik-manado",
    title: "Jasa Listrik Manado — Teknisi Terverifikasi, Bisa Panggilan",
    metaTitle: "Jasa Listrik Manado — Teknisi Panggilan Terverifikasi & Bergaransi",
    metaDescription:
      "Butuh jasa listrik di Manado? Teknisi terverifikasi siap panggilan: perbaikan listrik mati, korsleting, pasang stop kontak Rp75.000, instalasi listrik. Harga transparan, booking mudah di Samua Jasa.",
    intro:
      "Listrik bermasalah bikin repot — mati total, MCB sering turun, atau butuh titik listrik baru. Samua Jasa menghubungkan Anda dengan teknisi listrik terverifikasi di seluruh Kota Manado, dengan harga transparan dan ulasan asli dari customer. Tinggal pesan, teknisi datang ke lokasi Anda.",
    faqs: [
      {
        q: "Berapa biaya jasa listrik panggilan di Manado?",
        a: "Tergantung jenis pekerjaan. Perbaikan listrik mati mulai Rp100.000 per kunjungan, pasang stop kontak Rp75.000 per titik, pasang saklar Rp65.000, pasang lampu Rp50.000, dan ganti/pasang MCB Rp175.000 per unit. Semua harga tercantum di profil teknisi sebelum Anda memesan — tidak ada biaya tersembunyi.",
      },
      {
        q: "Berapa biaya perbaikan korsleting listrik?",
        a: "Perbaikan korsleting mulai Rp150.000 per kunjungan, sudah termasuk pencarian titik korslet. Bila ditemukan kabel atau komponen yang harus diganti, teknisi akan menginformasikan biaya materialnya dulu sebelum lanjut bekerja.",
      },
      {
        q: "Apakah ada layanan listrik darurat 24 jam di Manado?",
        a: "Ada. Untuk kondisi darurat seperti listrik mati total, korsleting, atau bau kabel terbakar, gunakan fitur Darurat di Samua Jasa. Sistem akan mencarikan teknisi emergency terdekat yang sedang aktif. Tarif layanan darurat mulai Rp200.000 per kunjungan.",
      },
      {
        q: "Area mana saja di Manado yang terlayani?",
        a: "Seluruh kecamatan di Kota Manado: Malalayang, Sario, Wanea, Wenang, Tikala, Mapanget, Singkil, Tuminting, sampai Bunaken. Setiap teknisi mencantumkan area layanannya, jadi Anda bisa memilih yang paling dekat.",
      },
      {
        q: "Apakah teknisi di Samua Jasa bisa dipercaya?",
        a: "Setiap teknisi melewati proses verifikasi identitas dan pengalaman sebelum tampil di platform. Anda juga bisa melihat rating, jumlah pekerjaan selesai, dan ulasan asli dari customer sebelumnya — jadi keputusan ada di tangan Anda, bukan tebak-tebakan.",
      },
    ],
    keywords: [
      "jasa listrik manado",
      "tukang listrik manado",
      "jasa listrik panggilan manado",
      "perbaikan listrik manado",
      "listrik darurat manado",
    ],
  },
  {
    slug: "jasa-instalasi-listrik-manado",
    title: "Jasa Instalasi Listrik Manado — Rumah, Kos, Toko & Kantor",
    metaTitle: "Jasa Instalasi Listrik Manado — Rumah Baru, Kos, Toko & Kantor",
    metaDescription:
      "Jasa instalasi listrik di Manado untuk rumah baru, kos-kosan, toko, dan kantor. Teknisi berpengalaman, pengerjaan rapi sesuai standar, survei gratis penawaran. Instalasi lampu rumah mulai Rp250.000.",
    intro:
      "Instalasi listrik bukan pekerjaan coba-coba — salah pasang bisa berujung korsleting dan kebakaran. Teknisi instalasi di Samua Jasa berpengalaman menangani rumah baru, kos-kosan, toko, sampai kantor di Manado, dengan pengerjaan rapi dan pembagian beban yang benar. Mulai dari tambah beberapa titik sampai instalasi satu bangunan penuh.",
    faqs: [
      {
        q: "Berapa biaya instalasi listrik rumah di Manado?",
        a: "Untuk pekerjaan per titik: tambah titik listrik Rp125.000 per titik dan instalasi titik lampu satu rumah mulai Rp250.000 per proyek. Untuk instalasi penuh rumah baru atau penggantian instalasi lama, biayanya dihitung lewat survei karena tergantung luas bangunan, jumlah titik, dan material — teknisi akan memberi penawaran tertulis dulu sebelum mulai.",
      },
      {
        q: "Berapa lama pengerjaan instalasi listrik?",
        a: "Pekerjaan kecil seperti tambah 2-3 titik biasanya selesai dalam sehari. Instalasi satu rumah tipe 36-45 umumnya 2-4 hari kerja, sedangkan kos-kosan atau ruko bisa lebih lama tergantung jumlah kamar dan kompleksitas panel. Estimasi waktu disepakati di awal.",
      },
      {
        q: "Apakah instalasinya sesuai standar keamanan?",
        a: "Teknisi di Samua Jasa bekerja mengikuti kaidah instalasi yang aman: ukuran kabel sesuai beban, sambungan tertutup rapi, MCB pembagi per kelompok beban, dan grounding bila diminta (instalasi grounding mulai Rp350.000). Untuk rumah baru yang butuh SLO (Sertifikat Laik Operasi), teknisi bisa mengarahkan prosesnya.",
      },
      {
        q: "Apakah bisa instalasi listrik untuk kos-kosan dengan meteran per kamar?",
        a: "Bisa. Beberapa teknisi kami spesialis instalasi kos: tiap kamar diberi jalur dan MCB sendiri sehingga pemakaian antar penghuni tidak saling mengganggu. Biayanya lewat survei dan penawaran sesuai jumlah kamar.",
      },
      {
        q: "Apakah ada garansi untuk pekerjaan instalasi?",
        a: "Kebijakan garansi ditentukan masing-masing teknisi dan tercantum di profilnya — umumnya berkisar 30 hari untuk pemasangan. Pastikan Anda menanyakan cakupan garansi saat menerima penawaran.",
      },
    ],
    keywords: [
      "jasa instalasi listrik manado",
      "instalasi listrik rumah manado",
      "instalasi listrik kos manado",
      "pasang instalasi listrik manado",
    ],
  },
  {
    slug: "teknisi-listrik-manado",
    title: "Teknisi Listrik Manado — Pilih Berdasarkan Rating & Ulasan",
    metaTitle: "Teknisi Listrik Manado — Terverifikasi, Berpengalaman, Rating Asli",
    metaDescription:
      "Daftar teknisi listrik terverifikasi di Manado. Bandingkan rating, ulasan customer, harga mulai, dan area layanan sebelum memesan. Perbaikan mulai Rp100.000, respons cepat, bisa darurat 24 jam.",
    intro:
      "Cari teknisi listrik di Manado sering berujung tanya sana-sini tanpa kepastian kualitas. Di Samua Jasa, semua teknisi tampil dengan rating asli, jumlah pekerjaan selesai, spesialisasi, dan harga mulai — jadi Anda memilih berdasarkan data, bukan katanya-katanya. Torang bantu ketemukan teknisi yang pas untuk kebutuhan Anda.",
    faqs: [
      {
        q: "Bagaimana cara memilih teknisi listrik yang tepat?",
        a: "Perhatikan tiga hal: badge terverifikasi (identitas dan pengalaman sudah dicek), rating beserta isi ulasannya (bukan hanya angka bintang), dan spesialisasi — teknisi perbaikan harian berbeda keahliannya dengan spesialis instalasi bangunan. Semua informasi ini terbuka di profil masing-masing teknisi.",
      },
      {
        q: "Berapa tarif teknisi listrik panggilan di Manado?",
        a: "Setiap teknisi mencantumkan harga mulainya sendiri. Sebagai gambaran: perbaikan listrik mati mulai Rp100.000 per kunjungan, pasang stop kontak Rp75.000 per titik, dan pemeriksaan menyeluruh instalasi Rp150.000. Harga final disepakati sebelum pekerjaan dimulai.",
      },
      {
        q: "Apakah teknisinya sudah diverifikasi?",
        a: "Ya. Teknisi baru berstatus pending dan baru bisa menerima pesanan setelah admin memverifikasi identitas serta pengalamannya. Teknisi dengan badge Verified artinya sudah lolos pemeriksaan tersebut.",
      },
      {
        q: "Bisakah memanggil teknisi tanpa membuat akun?",
        a: "Bisa. Anda dapat membuat booking sebagai tamu cukup dengan nama dan nomor HP aktif. Membuat akun sifatnya opsional, tapi memudahkan Anda memantau status pesanan dan menyimpan teknisi favorit.",
      },
      {
        q: "Bagaimana jika hasil kerja teknisi tidak memuaskan?",
        a: "Sampaikan lewat ulasan setelah pekerjaan selesai — rating memengaruhi tampilan teknisi di pencarian, jadi ulasan Anda benar-benar berdampak. Untuk kendala serius, hubungi admin Samua Jasa via WhatsApp dan kami bantu mediasi dengan teknisinya.",
      },
    ],
    keywords: [
      "teknisi listrik manado",
      "teknisi listrik panggilan manado",
      "teknisi listrik terdekat",
      "jasa teknisi listrik manado",
    ],
  },
  {
    slug: "jasa-ac-manado",
    title: "Jasa Service AC Manado — Segera Hadir di Samua Jasa",
    metaTitle: "Jasa AC Manado — Cuci, Isi Freon & Service AC (Segera Hadir)",
    metaDescription:
      "Layanan jasa AC di Manado segera hadir di Samua Jasa: cuci AC, isi freon, service, dan pasang AC oleh teknisi terverifikasi. Saat ini kategori Listrik sudah aktif — daftar jadi mitra AC sekarang.",
    intro:
      "Kategori jasa AC di Samua Jasa sedang disiapkan — torang sementara mengumpulkan dan memverifikasi teknisi AC terbaik di Manado supaya kualitasnya setara kategori Listrik yang sudah berjalan. Sambil menunggu, Anda tetap bisa chat admin bila butuh bantuan mendesak, atau jelajahi layanan listrik yang sudah aktif.",
    faqs: [
      {
        q: "Kapan layanan jasa AC di Samua Jasa dibuka?",
        a: "Kami sedang dalam tahap onboarding dan verifikasi mitra teknisi AC di Manado. Targetnya dibuka dalam waktu dekat — pantau halaman ini atau ikuti pengumuman di beranda Samua Jasa.",
      },
      {
        q: "Layanan AC apa saja yang akan tersedia?",
        a: "Rencananya mencakup cuci AC rutin, isi/tambah freon, perbaikan AC tidak dingin atau bocor, serta pasang dan bongkar-pasang unit AC untuk rumah, kos, dan kantor di Manado.",
      },
      {
        q: "Saya butuh service AC sekarang, bagaimana?",
        a: "Silakan chat admin Samua Jasa lewat WhatsApp. Walau kategorinya belum resmi dibuka, kami bantu carikan rekomendasi teknisi AC yang bisa dihubungi di area Anda.",
      },
      {
        q: "Saya teknisi AC di Manado — bisa jadi mitra?",
        a: "Bisa dan justru ini waktu yang tepat. Daftarkan diri lewat halaman Daftar Teknisi di Samua Jasa. Mitra yang bergabung lebih awal akan tampil sejak hari pertama kategori AC dibuka.",
      },
      {
        q: "Apakah harganya nanti transparan seperti jasa listrik?",
        a: "Ya. Sama seperti kategori Listrik, setiap teknisi AC akan mencantumkan harga mulai per layanan, dan rating serta ulasan customer terbuka untuk umum sebelum Anda memesan.",
      },
    ],
    keywords: [
      "jasa ac manado",
      "service ac manado",
      "cuci ac manado",
      "isi freon manado",
    ],
  },
  {
    slug: "jasa-plumbing-manado",
    title: "Jasa Plumbing Manado — Segera Hadir di Samua Jasa",
    metaTitle: "Jasa Plumbing Manado — Pipa, Keran & Saluran Mampet (Segera Hadir)",
    metaDescription:
      "Layanan plumbing di Manado segera hadir di Samua Jasa: perbaikan pipa bocor, keran, saluran mampet, dan pompa air oleh tukang terverifikasi. Kategori Listrik sudah aktif — mitra plumbing bisa daftar sekarang.",
    intro:
      "Kategori plumbing (ledeng) di Samua Jasa sedang disiapkan — mulai dari perbaikan keran dan pipa bocor sampai saluran mampet dan pompa air. Torang sementara memverifikasi mitra tukang ledeng terbaik di Manado agar standarnya sama dengan kategori Listrik. Butuh bantuan sekarang? Chat admin, kami bantu semampunya.",
    faqs: [
      {
        q: "Kapan layanan plumbing di Samua Jasa dibuka?",
        a: "Kami sedang merekrut dan memverifikasi mitra tukang ledeng di Manado. Kategori ini akan dibuka begitu jumlah mitra terverifikasi mencukupi untuk melayani seluruh kota — pantau terus halaman ini.",
      },
      {
        q: "Layanan plumbing apa saja yang akan tersedia?",
        a: "Rencananya: perbaikan keran dan pipa bocor, pembersihan saluran mampet, pemasangan closet dan wastafel, serta service dan pemasangan pompa air untuk rumah dan tempat usaha di Manado.",
      },
      {
        q: "Pipa saya bocor sekarang, harus bagaimana?",
        a: "Tutup dulu stop kran utama agar air tidak terbuang, lalu chat admin Samua Jasa lewat WhatsApp. Walau kategori plumbing belum resmi aktif, kami bantu carikan rekomendasi tukang yang bisa dipanggil di area Anda.",
      },
      {
        q: "Saya tukang ledeng di Manado — bisa gabung jadi mitra?",
        a: "Sangat bisa. Daftar lewat halaman Daftar Teknisi. Mitra yang mendaftar lebih awal akan diverifikasi lebih dulu dan langsung tampil saat kategori plumbing dibuka.",
      },
    ],
    keywords: [
      "jasa plumbing manado",
      "tukang ledeng manado",
      "perbaikan pipa bocor manado",
      "saluran mampet manado",
    ],
  },
  areaPage({
    areaSlug: "malalayang",
    areaName: "Malalayang",
    introFlavor:
      "Kawasan Malalayang sampai sekitar pantai dan kampus termasuk area layanan utama beberapa teknisi terverifikasi kami — cocok untuk rumah tinggal maupun kos-kosan.",
    coverageNote:
      "Beberapa teknisi terverifikasi kami berbasis di Malalayang dan menjadikannya area layanan utama, sehingga respons untuk kawasan ini termasuk yang paling cepat.",
  }),
  areaPage({
    areaSlug: "wanea",
    areaName: "Wanea",
    introFlavor:
      "Wanea termasuk area dengan pilihan teknisi terbanyak di Samua Jasa — dari perbaikan harian sampai spesialis instalasi bangunan.",
    coverageNote:
      "Wanea dilayani oleh banyak teknisi terverifikasi sekaligus, jadi Anda punya lebih banyak pilihan untuk membandingkan rating dan harga.",
  }),
  areaPage({
    areaSlug: "sario",
    areaName: "Sario",
    introFlavor:
      "Kawasan Sario yang padat ruko dan tempat usaha membutuhkan penanganan listrik yang rapi — teknisi kami terbiasa menangani rumah maupun bangunan komersial di sini.",
    coverageNote:
      "Sejumlah teknisi terverifikasi mencantumkan Sario sebagai area layanannya, termasuk yang berpengalaman menangani listrik toko dan tempat usaha.",
  }),
  areaPage({
    areaSlug: "mapanget",
    areaName: "Mapanget",
    introFlavor:
      "Perumahan baru terus tumbuh di Mapanget, dan kebutuhan instalasi serta perbaikan listrik ikut meningkat — teknisi kami siap menjangkau hingga kawasan sekitar bandara.",
    coverageNote:
      "Ada teknisi terverifikasi yang berbasis langsung di Mapanget, ditambah teknisi area utara Manado lain yang menjangkau kawasan ini.",
  }),
  areaPage({
    areaSlug: "wenang",
    areaName: "Wenang",
    introFlavor:
      "Sebagai pusat kota Manado, Wenang penuh dengan ruko, kantor, dan tempat usaha — teknisi kami berpengalaman menangani instalasi komersial maupun rumah tinggal di kawasan ini.",
    coverageNote:
      "Beberapa teknisi terverifikasi melayani Wenang, termasuk tim yang spesialis instalasi listrik toko, cafe, dan kantor di pusat kota.",
  }),
  areaPage({
    areaSlug: "tikala",
    areaName: "Tikala",
    introFlavor:
      "Untuk warga Tikala dan sekitarnya, tidak perlu jauh-jauh mencari tukang listrik — beberapa teknisi terverifikasi kami rutin menerima panggilan di kawasan ini.",
    coverageNote:
      "Tikala termasuk area layanan beberapa teknisi terverifikasi kami, termasuk teknisi yang melayani panggilan darurat korsleting dan listrik mati.",
  }),
  areaPage({
    areaSlug: "singkil",
    areaName: "Singkil",
    introFlavor:
      "Kawasan Singkil dengan pemukiman padatnya rawan masalah beban listrik berlebih — teknisi kami siap membantu dari perbaikan ringan sampai penataan ulang instalasi.",
    coverageNote:
      "Beberapa teknisi terverifikasi melayani Singkil secara rutin, termasuk untuk panggilan perbaikan cepat dan pemeriksaan instalasi lama.",
  }),
  areaPage({
    areaSlug: "tuminting",
    areaName: "Tuminting",
    introFlavor:
      "Warga Tuminting kini bisa memanggil teknisi listrik terverifikasi tanpa harus menunggu lama — cukup pesan online, teknisi datang ke alamat Anda.",
    coverageNote:
      "Tuminting masuk dalam jangkauan beberapa teknisi terverifikasi kami yang melayani kawasan utara Manado.",
  }),
];

export function getSeoPage(slug: string): SeoPage | undefined {
  return seoPages.find((p) => p.slug === slug);
}

/** Label pendek untuk chip link internal, diturunkan dari slug. */
export function seoPageLabel(slug: string): string {
  return slug
    .split("-")
    .map((w) => (w === "ac" ? "AC" : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}
