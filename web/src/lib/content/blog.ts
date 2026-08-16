// Artikel blog Samua Jasa — konten statis, angka konsisten dengan seed layanan.

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string; // ISO date
  readMinutes: number;
  sections: { h2: string; paragraphs: string[] }[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: "biaya-instalasi-listrik-rumah-manado",
    title: "Berapa Biaya Instalasi Listrik Rumah di Manado?",
    excerpt:
      "Panduan lengkap kisaran biaya instalasi listrik rumah di Manado 2026: dari tarif per titik, instalasi lampu satu rumah, sampai kapan Anda butuh survei dan penawaran.",
    category: "Harga & Biaya",
    publishedAt: "2026-07-05",
    readMinutes: 5,
    sections: [
      {
        h2: "Faktor yang Menentukan Biaya Instalasi",
        paragraphs: [
          "Biaya instalasi listrik rumah tidak bisa dipukul rata karena bergantung pada beberapa hal: luas bangunan, jumlah titik (stop kontak, saklar, lampu), jenis dan panjang kabel yang dibutuhkan, kondisi bangunan (baru atau renovasi), serta apakah instalasi lama perlu dibongkar dulu. Rumah tipe 36 dengan 15 titik jelas berbeda biayanya dengan rumah dua lantai berisi 40 titik.",
          "Material juga berpengaruh besar. Kabel berstandar SNI, MCB berkualitas, dan pipa pelindung yang baik memang membuat biaya awal lebih tinggi, tetapi jauh lebih aman dan awet dibanding material murah yang berisiko korsleting beberapa tahun kemudian.",
        ],
      },
      {
        h2: "Kisaran Harga Pekerjaan Listrik di Manado",
        paragraphs: [
          "Sebagai gambaran, berikut tarif yang berlaku di teknisi-teknisi Samua Jasa: pemasangan stop kontak Rp75.000 per titik, pemasangan saklar Rp65.000 per titik, pemasangan lampu Rp50.000 per titik, dan penambahan titik listrik dari jalur yang sudah ada Rp125.000 per titik. Untuk pemasangan atau penggantian MCB, tarifnya Rp175.000 per unit.",
          "Untuk pekerjaan yang lebih besar, instalasi titik lampu satu rumah (termasuk jalur kabel) dimulai dari Rp250.000 per proyek, sementara perbaikan dan penataan panel listrik mulai Rp200.000 per kunjungan. Pekerjaan perbaikan seperti listrik mati mulai Rp100.000 dan penanganan korsleting mulai Rp150.000 per kunjungan.",
        ],
      },
      {
        h2: "Kapan Perlu Survei dan Penawaran?",
        paragraphs: [
          "Instalasi penuh rumah baru, penggantian instalasi lama, atau instalasi kos-kosan dengan MCB per kamar hampir selalu membutuhkan survei terlebih dahulu. Teknisi akan datang melihat kondisi bangunan, menghitung jumlah titik dan kebutuhan material, lalu memberikan penawaran tertulis. Dengan begitu Anda tahu total biayanya sebelum pekerjaan dimulai — bukan kaget di akhir.",
          "Jangan ragu meminta rincian penawaran: berapa untuk jasa, berapa untuk material, dan apa merek materialnya. Teknisi yang profesional tidak akan keberatan menjelaskan.",
        ],
      },
      {
        h2: "Tips Menghemat Tanpa Mengorbankan Keamanan",
        paragraphs: [
          "Gabungkan beberapa pekerjaan dalam satu panggilan — memasang lima titik sekaligus lebih hemat daripada lima kali panggilan terpisah. Rencanakan letak titik listrik sejak awal agar tidak ada bongkar-pasang, dan jangan tergoda menghemat di material: kabel dan MCB adalah nyawa instalasi Anda.",
          "Butuh instalasi listrik di Manado? Di Samua Jasa Anda bisa membandingkan teknisi terverifikasi lengkap dengan rating, ulasan, dan harga mulainya. Pesan online atau konsultasi dulu lewat WhatsApp — gratis, tanpa komitmen.",
        ],
      },
    ],
  },
  {
    slug: "penyebab-listrik-sering-jeglek",
    title: "5 Penyebab Listrik Rumah Sering Jeglek",
    excerpt:
      "MCB rumah sering turun sendiri? Kenali 5 penyebab paling umum listrik sering jeglek — dari beban berlebih sampai instalasi tua — dan cara mengatasinya.",
    category: "Tips & Edukasi",
    publishedAt: "2026-07-18",
    readMinutes: 4,
    sections: [
      {
        h2: "1. Beban Listrik Melebihi Kapasitas",
        paragraphs: [
          "Penyebab paling umum: pemakaian melebihi daya terpasang. Rumah dengan daya 900 VA yang menyalakan rice cooker, dispenser, dan setrika bersamaan hampir pasti jeglek. Solusinya: atur pemakaian alat berdaya besar agar tidak bersamaan, atau ajukan tambah daya ke PLN bila kebutuhan memang sudah meningkat.",
        ],
      },
      {
        h2: "2. Korsleting (Hubung Singkat)",
        paragraphs: [
          "Bila MCB langsung turun begitu dinaikkan, kemungkinan besar ada korsleting — kabel terkelupas yang saling bersentuhan, air masuk ke fitting lampu, atau stop kontak yang gosong. Ini kondisi berbahaya yang tidak boleh dibiarkan. Jangan memaksa menaikkan MCB berulang kali; matikan peralatan dan panggil teknisi. Di Samua Jasa, perbaikan korsleting mulai Rp150.000 per kunjungan termasuk pencarian titik korsletnya.",
        ],
      },
      {
        h2: "3. MCB Sudah Lemah atau Aus",
        paragraphs: [
          "MCB punya umur pakai. Komponen yang sudah tua menjadi sensitif dan bisa turun sendiri meski beban normal. Cirinya: jeglek terjadi acak tanpa pola, bahkan saat pemakaian sedikit. Penggantian MCB relatif murah — di teknisi Samua Jasa tarifnya Rp175.000 per unit sudah termasuk pemasangan — dan efeknya langsung terasa.",
        ],
      },
      {
        h2: "4. Kebocoran Arus dari Peralatan Rusak",
        paragraphs: [
          "Kulkas tua, pompa air, atau mesin cuci yang komponennya mulai rusak bisa membocorkan arus ke bodi alat. Selain membuat MCB turun, ini juga berisiko menyetrum. Cara mengeceknya: cabut alat yang dicurigai satu per satu; bila listrik stabil setelah satu alat dicabut, alat itulah biang keroknya. Servis alatnya atau ganti bila sudah tidak layak.",
        ],
      },
      {
        h2: "5. Instalasi Sudah Tua",
        paragraphs: [
          "Instalasi berumur 15-20 tahun ke atas sering bermasalah: isolasi kabel getas, sambungan kendor, dan kapasitas kabel tidak lagi sesuai pemakaian zaman sekarang. Kalau rumah Anda sering jeglek tanpa sebab jelas dan usianya sudah lanjut, lakukan pemeriksaan menyeluruh — di Samua Jasa, audit instalasi lengkap dengan rekomendasi perbaikannya bertarif Rp150.000 per kunjungan.",
          "Listrik yang sering jeglek adalah alarm, bukan sekadar gangguan. Bila lima penyebab di atas sulit Anda pastikan sendiri, panggil teknisi terverifikasi lewat Samua Jasa — perbaikan listrik mulai Rp100.000, teknisi datang ke rumah Anda di seluruh Manado.",
        ],
      },
    ],
  },
  {
    slug: "tips-memilih-teknisi-listrik-manado",
    title: "Tips Memilih Teknisi Listrik di Manado",
    excerpt:
      "Jangan asal panggil tukang listrik. Ini 5 hal yang wajib Anda cek sebelum memilih teknisi listrik di Manado: verifikasi, ulasan, harga di depan, spesialisasi, dan garansi.",
    category: "Tips & Edukasi",
    publishedAt: "2026-07-29",
    readMinutes: 4,
    sections: [
      {
        h2: "Cek Verifikasi dan Rekam Jejak",
        paragraphs: [
          "Pekerjaan listrik menyangkut keselamatan rumah dan keluarga, jadi jangan asal memanggil orang yang tidak jelas latar belakangnya. Pastikan teknisi punya identitas jelas dan rekam jejak yang bisa dicek. Di Samua Jasa, teknisi berbadge Verified sudah melewati pemeriksaan identitas dan pengalaman oleh admin sebelum bisa menerima pesanan.",
        ],
      },
      {
        h2: "Baca Ulasan, Bukan Cuma Bintangnya",
        paragraphs: [
          "Rating 4,8 dari 100 ulasan jauh lebih meyakinkan daripada 5,0 dari 2 ulasan. Baca juga isi ulasannya: apakah teknisi datang tepat waktu, kerjanya rapi, dan harganya sesuai kesepakatan? Ulasan yang menyebut detail pekerjaan (misalnya pasang panel, instalasi kos) lebih bisa dipercaya daripada pujian umum.",
        ],
      },
      {
        h2: "Minta Harga di Depan",
        paragraphs: [
          "Teknisi profesional tidak keberatan menyebut tarif sebelum bekerja. Sebagai patokan wajar di Manado: pasang stop kontak Rp75.000 per titik, perbaikan listrik mati mulai Rp100.000, dan penanganan korsleting mulai Rp150.000 per kunjungan. Waspadai dua ekstrem: harga mencurigakan murah (biasanya material asal-asalan) dan harga yang baru disebut setelah pekerjaan selesai.",
        ],
      },
      {
        h2: "Sesuaikan Spesialisasi dengan Kebutuhan",
        paragraphs: [
          "Tidak semua teknisi sama. Ada yang jago perbaikan harian — listrik mati, MCB turun, ganti saklar — ada pula spesialis instalasi bangunan, panel, dan listrik komersial untuk toko atau kantor. Untuk instalasi rumah baru atau kos-kosan, pilih teknisi yang memang mencantumkan spesialisasi instalasi, bukan sekadar yang paling cepat merespons.",
        ],
      },
      {
        h2: "Tanyakan Garansi Pekerjaan",
        paragraphs: [
          "Garansi adalah bukti teknisi yakin dengan kualitas kerjanya. Umumnya teknisi yang baik memberi garansi sekitar 30 hari untuk pemasangan — bila dalam masa itu ada masalah dari pekerjaannya, ia datang memperbaiki tanpa biaya tambahan. Pastikan cakupan garansi disepakati sejak awal.",
          "Malas ribet mengecek satu per satu? Samua Jasa sudah merangkum semuanya: verifikasi, rating dan ulasan asli, harga mulai, spesialisasi, sampai area layanan tiap teknisi listrik di Manado. Tinggal bandingkan, pilih, dan pesan — teknisi datang ke lokasi Anda.",
        ],
      },
    ],
  },
  {
    slug: "biaya-pasang-stop-kontak",
    title: "Berapa Biaya Pasang Stop Kontak?",
    excerpt:
      "Tarif pasang stop kontak di Manado mulai Rp75.000 per titik. Simak kapan biayanya bisa berbeda, bahaya memasang sendiri, dan tips agar lebih hemat.",
    category: "Harga & Biaya",
    publishedAt: "2026-08-06",
    readMinutes: 3,
    sections: [
      {
        h2: "Tarif Standar di Manado",
        paragraphs: [
          "Di teknisi-teknisi Samua Jasa, pemasangan stop kontak baru atau penggantian yang rusak bertarif Rp75.000 per titik. Tarif ini berlaku bila jalur kabelnya sudah tersedia — teknisi tinggal memasang atau mengganti unit stop kontaknya. Sebagai perbandingan, pasang saklar Rp65.000 per titik dan pasang lampu Rp50.000 per titik.",
        ],
      },
      {
        h2: "Kapan Biayanya Lebih Tinggi?",
        paragraphs: [
          "Bila lokasi stop kontak baru belum punya jalur kabel, pekerjaannya menjadi penambahan titik listrik: teknisi menarik jalur baru dari titik terdekat atau dari panel. Tarifnya Rp125.000 per titik, belum termasuk material kabel bila jaraknya jauh. Harga juga bisa berbeda bila dinding harus dibobok untuk jalur tanam, atau bila Anda memilih stop kontak jenis khusus seperti tahan air untuk area luar.",
          "Intinya: sampaikan kondisi lokasi sejujurnya saat memesan (ada jalur atau belum, dinding bata atau gypsum), supaya teknisi bisa memberi estimasi yang akurat sejak awal.",
        ],
      },
      {
        h2: "Kenapa Tidak Pasang Sendiri Saja?",
        paragraphs: [
          "Memasang stop kontak terlihat sederhana, tapi kesalahan kecil berakibat besar: polaritas terbalik, sambungan kendor yang lama-lama panas, atau ukuran kabel tidak sesuai beban. Stop kontak yang meleleh dan gosong adalah salah satu pemicu kebakaran rumah paling umum. Dengan tarif Rp75.000, memakai teknisi jauh lebih murah daripada risikonya.",
        ],
      },
      {
        h2: "Tips Hemat: Gabungkan Beberapa Pekerjaan",
        paragraphs: [
          "Karena teknisi datang per kunjungan, paling hemat bila Anda menggabungkan beberapa pekerjaan sekaligus: pasang dua stop kontak, ganti saklar yang longgar, plus periksa MCB yang sering turun dalam satu panggilan.",
          "Butuh pasang atau ganti stop kontak di Manado? Cari teknisi listrik terverifikasi di Samua Jasa — harga jelas di depan, ulasan customer asli, dan bisa pesan tanpa ribet lewat web atau WhatsApp.",
        ],
      },
    ],
  },
  {
    slug: "bahaya-instalasi-listrik-tidak-standar",
    title: "Bahaya Instalasi Listrik yang Tidak Sesuai Standar",
    excerpt:
      "Instalasi listrik asal jadi bisa berujung kebakaran dan sengatan listrik. Kenali ciri-ciri instalasi bermasalah dan langkah pencegahannya sebelum terlambat.",
    category: "Keamanan",
    publishedAt: "2026-08-12",
    readMinutes: 5,
    sections: [
      {
        h2: "Risiko Nyata: Kebakaran dan Sengatan",
        paragraphs: [
          "Data kebakaran di Indonesia dari tahun ke tahun konsisten menunjukkan korsleting listrik sebagai salah satu penyebab terbesar kebakaran rumah. Instalasi yang tidak sesuai standar — kabel terlalu kecil untuk bebannya, sambungan dililit seadanya tanpa isolasi layak, atau tanpa MCB pembagi — bekerja diam-diam: panas menumpuk di balik dinding sampai suatu saat memicu api.",
          "Selain kebakaran, instalasi asal jadi juga berisiko menyetrum penghuni, terutama bila tidak ada grounding dan ada kebocoran arus ke bodi peralatan seperti kulkas, mesin cuci, atau pompa air.",
        ],
      },
      {
        h2: "Ciri-Ciri Instalasi Bermasalah",
        paragraphs: [
          "Waspadai tanda-tanda ini di rumah Anda: MCB sering turun tanpa sebab jelas, stop kontak atau saklar terasa hangat saat disentuh, ada bau hangus samar di sekitar titik listrik, lampu berkedip saat alat besar menyala, bekas hitam di sekitar stop kontak, atau kabel yang terlihat getas dan terkelupas. Satu saja dari tanda ini muncul, instalasi Anda perlu diperiksa.",
          "Rumah berusia 15 tahun ke atas atau rumah yang instalasinya pernah ditambah-tambah sendiri tanpa perhitungan juga masuk kategori rawan, meski belum menunjukkan gejala.",
        ],
      },
      {
        h2: "Standar Minimum yang Wajib Dipenuhi",
        paragraphs: [
          "Instalasi yang baik memakai kabel berstandar SNI dengan ukuran sesuai beban, sambungan tertutup dalam kotak sambung, MCB pembagi per kelompok beban (bukan satu MCB untuk seluruh rumah), dan grounding yang berfungsi. Grounding sering diabaikan padahal perannya vital: mengalirkan arus bocor ke tanah alih-alih ke tubuh Anda. Di Samua Jasa, pemasangan grounding dimulai dari Rp350.000 per proyek.",
        ],
      },
      {
        h2: "Apa yang Harus Anda Lakukan?",
        paragraphs: [
          "Langkah paling masuk akal: mulai dari pemeriksaan. Audit menyeluruh kondisi instalasi oleh teknisi — lengkap dengan rekomendasi perbaikannya — bertarif Rp150.000 per kunjungan di Samua Jasa. Dari hasilnya Anda tahu persis mana yang masih aman dan mana yang harus segera dibenahi, sehingga biaya perbaikan bisa diprioritaskan.",
          "Jangan menunggu sampai ada bau hangus. Panggil teknisi listrik terverifikasi lewat Samua Jasa — pilih berdasarkan rating dan ulasan asli, harga transparan sejak awal, dan teknisi datang ke rumah Anda di seluruh area Manado.",
        ],
      },
    ],
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}
