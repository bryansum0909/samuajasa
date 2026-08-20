import type { Metadata } from "next";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SectionHeading from "@/components/ui/SectionHeading";
import FaqAccordion from "@/components/FaqAccordion";
import WhatsAppButton from "@/components/WhatsAppButton";
import { waLink } from "@/lib/format";
import GaleriLightbox, { type GaleriItem } from "./GaleriLightbox";

const WA = "6282344114466";
const WA_TAMPIL = "0823-4411-4466";

const wa = (layanan: string) =>
  waLink(WA, `Halo, saya ingin bertanya tentang ${layanan} di Manado. Mohon info survei & penawarannya.`);

export const metadata: Metadata = {
  title: "Jasa Instalasi Listrik Manado — Instalasi, Maintenance & Solar Panel",
  description:
    "Jasa instalasi & maintenance listrik Manado: instalasi listrik rumah, toko, kantor & gedung, perbaikan listrik, panel & MCB, grounding, hingga instalasi & maintenance solar panel (PLTS). Tim berpengalaman, rapi, bergaransi. Hubungi WA 0823-4411-4466.",
  keywords: [
    "jasa instalasi listrik manado", "jasa listrik manado", "teknisi listrik manado",
    "maintenance listrik manado", "jasa solar panel manado", "instalasi PLTS manado",
    "pasang solar panel manado", "tukang listrik manado",
  ],
  alternates: { canonical: "/jasainstalasilistrikmanado" },
};

const LAYANAN = [
  {
    icon: "🏠",
    nama: "Instalasi Listrik Rumah & Bangunan Baru",
    desc: "Instalasi listrik lengkap untuk rumah baru, renovasi, dan penggantian instalasi lama — jalur kabel rapi, aman, sesuai standar.",
  },
  {
    icon: "🏪",
    nama: "Instalasi Listrik Toko, Cafe, Kantor & Kos",
    desc: "Instalasi untuk tempat usaha: pembagian beban per area, jalur khusus AC & peralatan, hingga MCB per kamar kos.",
  },
  {
    icon: "⚡",
    nama: "Perbaikan Listrik",
    desc: "Listrik mati sebagian/total, korsleting, MCB sering turun, bau kabel terbakar — kami cari sumbernya dan tuntaskan.",
  },
  {
    icon: "🔧",
    nama: "Maintenance Listrik Rutin",
    desc: "Perawatan berkala untuk rumah, kos, kantor, hingga gedung: pemeriksaan instalasi, panel, dan perapian jalur kabel.",
  },
  {
    icon: "💡",
    nama: "Pemasangan Lampu & Titik Listrik",
    desc: "Pasang lampu, downlight, track light, stop kontak, saklar, dan penambahan titik listrik baru.",
  },
  {
    icon: "🗄️",
    nama: "Panel Listrik & MCB",
    desc: "Perakitan dan penataan panel distribusi, penggantian MCB, penyeimbangan beban untuk rumah dan bangunan usaha.",
  },
  {
    icon: "☀️",
    nama: "Instalasi Solar Panel (PLTS)",
    desc: "Pemasangan PLTS atap on-grid maupun off-grid/hybrid: panel surya, inverter, combiner box, hingga battery bank.",
  },
  {
    icon: "🧽",
    nama: "Maintenance Solar Panel",
    desc: "Pembersihan panel surya berkala, pengecekan inverter, baterai, dan proteksi agar produksi listrik tetap maksimal.",
  },
  {
    icon: "🛡️",
    nama: "Grounding & Proteksi",
    desc: "Instalasi grounding dan surge protection untuk keamanan instalasi listrik maupun sistem PLTS Anda.",
  },
  {
    icon: "✨",
    nama: "Lampu Dekorasi & Fasad Gedung",
    desc: "Instalasi lampu strip/aksen fasad gedung, cafe, dan rumah — hasil terpasang rapi dan tahan cuaca.",
  },
];

const GALERI: GaleriItem[] = [
  { src: "/galeri/kerja-20.jpg", kategori: "Lampu Fasad", caption: "Hasil instalasi lampu aksen fasad gedung Graha Religi Manado" },
  { src: "/galeri/kerja-04.jpg", kategori: "Instalasi Cafe", caption: "Hasil instalasi lampu track & jalur AC di cafe" },
  { src: "/galeri/kerja-19.jpg", kategori: "Solar Panel", caption: "Instalasi inverter, panel distribusi & battery bank PLTS" },
  { src: "/galeri/kerja-02.jpg", kategori: "Solar Panel", caption: "Maintenance panel surya PLTS atap fasilitas kesehatan (Minahasa)" },
  { src: "/galeri/kerja-03.jpg", kategori: "Panel & MCB", caption: "Perakitan panel distribusi MCB dengan busbar tembaga" },
  { src: "/galeri/kerja-01.jpg", kategori: "Pemasangan Lampu", caption: "Pemasangan lampu sorot pada rangka plafon ruang usaha" },
  { src: "/galeri/kerja-17.jpg", kategori: "Solar Panel", caption: "Perakitan combiner box PLTS dengan surge protector" },
  { src: "/galeri/kerja-11.jpg", kategori: "Solar Panel", caption: "Pembersihan panel surya PLTS atap Puskesmas Pineleng" },
  { src: "/galeri/kerja-09.jpg", kategori: "Instalasi Baru", caption: "Pengerjaan titik instalasi listrik bangunan baru" },
  { src: "/galeri/kerja-10.jpg", kategori: "Instalasi Kabel", caption: "Penarikan jalur kabel instalasi pada rangka atap gedung" },
  { src: "/galeri/kerja-08.jpg", kategori: "Jalur AC", caption: "Perapian jalur kelistrikan unit AC ruang kantor" },
  { src: "/galeri/kerja-12.jpg", kategori: "Solar Panel", caption: "Pencucian modul surya agar produksi listrik maksimal" },
  { src: "/galeri/kerja-16.jpg", kategori: "Perbaikan", caption: "Perbaikan panel kontrol & penataan ulang jalur kabel lama" },
  { src: "/galeri/kerja-13.jpg", kategori: "Maintenance", caption: "Perapian jalur pipa kabel area servis dapur komersial" },
  { src: "/galeri/kerja-14.jpg", kategori: "Instalasi Gedung", caption: "Instalasi kelistrikan koridor fasilitas kesehatan (Manado)" },
  { src: "/galeri/kerja-15.jpg", kategori: "Instalasi Rooftop", caption: "Penyambungan instalasi lampu rooftop di pusat kota Manado" },
  { src: "/galeri/kerja-07.jpg", kategori: "Solar Panel", caption: "Pemasangan battery bank sistem PLTS" },
  { src: "/galeri/kerja-18.jpg", kategori: "Solar Panel", caption: "Pengecekan tegangan battery bank PLTS dengan clamp meter" },
  { src: "/galeri/kerja-05.jpg", kategori: "Persiapan", caption: "Perakitan fitting & box instalasi sebelum pemasangan" },
  { src: "/galeri/kerja-06.jpg", kategori: "Proyek Gedung", caption: "Lokasi proyek instalasi gedung Graha Religi Manado" },
];

const DIPERCAYA = [
  "Rumah tinggal", "Kos & kontrakan", "Cafe & restoran", "Kantor & toko",
  "Puskesmas & fasilitas publik", "Gedung komersial",
];

const LANGKAH = [
  { no: "1", judul: "Chat WhatsApp", desc: "Ceritakan kebutuhan Anda — kirim foto/video kondisi di lokasi bila ada." },
  { no: "2", judul: "Survei & Penawaran", desc: "Kami survei ke lokasi, lalu Anda terima penawaran harga yang jelas sebelum pengerjaan." },
  { no: "3", judul: "Pengerjaan", desc: "Tim mengerjakan sesuai kesepakatan — rapi, aman, dan tepat waktu." },
  { no: "4", judul: "Serah Terima & Garansi", desc: "Hasil dicek bersama. Pekerjaan kami bergaransi — ada kendala, kami datang lagi." },
];

const KEUNGGULAN = [
  { icon: "🧰", judul: "Berpengalaman", desc: "Terbiasa menangani rumah, tempat usaha, fasilitas publik, hingga PLTS." },
  { icon: "📐", judul: "Rapi & Sesuai Standar", desc: "Jalur kabel tertata, panel terlabel, pengerjaan memperhatikan keamanan." },
  { icon: "💬", judul: "Respon Cepat", desc: "Chat WhatsApp langsung dibalas — jadwal survei bisa diatur fleksibel." },
  { icon: "💰", judul: "Harga Transparan", desc: "Penawaran jelas sebelum kerja. Tidak ada biaya siluman." },
  { icon: "✅", judul: "Bergaransi", desc: "Hasil pekerjaan kami jamin — klaim garansi mudah, cukup chat WA." },
  { icon: "📍", judul: "Lokal Manado", desc: "Tim asli Sulawesi Utara — cepat sampai, paham kondisi lapangan." },
];

const AREA = [
  "Kota Manado (semua kecamatan)", "Minahasa", "Minahasa Utara", "Tomohon", "Bitung",
];

const FAQS = [
  {
    q: "Apakah survei ke lokasi dikenakan biaya?",
    a: "Untuk area Kota Manado dan sekitarnya, survei dan konsultasi awal gratis. Anda hanya membayar bila penawaran disetujui dan pekerjaan dilakukan.",
  },
  {
    q: "Bagaimana cara mengetahui harga pekerjaannya?",
    a: "Chat WhatsApp ke 0823-4411-4466, ceritakan kebutuhan Anda (boleh sertakan foto). Untuk pekerjaan sederhana kami bisa beri estimasi langsung; untuk instalasi besar kami survei dulu agar penawarannya akurat.",
  },
  {
    q: "Apakah melayani pemasangan solar panel untuk rumah?",
    a: "Ya. Kami mengerjakan instalasi PLTS atap untuk rumah maupun bangunan usaha — mulai dari panel surya, inverter, hingga battery bank untuk sistem off-grid/hybrid, termasuk maintenance berkala seperti pembersihan panel dan pengecekan sistem.",
  },
  {
    q: "Material disediakan siapa?",
    a: "Fleksibel. Kami bisa sekalian menyediakan material dengan kualitas terjamin (tercantum jelas di penawaran), atau memasang material yang sudah Anda beli sendiri.",
  },
  {
    q: "Apakah ada garansi pekerjaan?",
    a: "Ada. Setiap pekerjaan instalasi kami bergaransi — bila ada kendala pada hasil pengerjaan, tim kami datang kembali tanpa biaya tambahan.",
  },
  {
    q: "Melayani area mana saja?",
    a: "Seluruh Kota Manado dan sekitarnya: Minahasa, Minahasa Utara, Tomohon, hingga Bitung. Untuk lokasi di luar itu, silakan chat dulu — banyak proyek kami justru di luar kota.",
  },
];

export default function JasaInstalasiListrikManadoPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Electrician",
    name: "Samua Jasa — Jasa Instalasi Listrik Manado",
    description:
      "Jasa instalasi & maintenance listrik serta solar panel (PLTS) di Manado dan sekitarnya.",
    telephone: "+6282344114466",
    areaServed: ["Manado", "Minahasa", "Minahasa Utara", "Tomohon", "Bitung"],
    address: { "@type": "PostalAddress", addressLocality: "Manado", addressRegion: "Sulawesi Utara", addressCountry: "ID" },
    url: "https://samuajasa.vercel.app/jasainstalasilistrikmanado",
    priceRange: "Rp$",
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="pb-24 md:pb-0">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="hero-grid absolute inset-0" aria-hidden />
        <div
          className="absolute inset-0"
          aria-hidden
          style={{ background: "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(250,204,21,0.10), transparent 70%)" }}
        />
        <div className="relative mx-auto max-w-6xl px-4 py-14 text-center sm:py-20">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
            ⚡ Layanan Langsung Tim Samua Jasa
          </span>
          <h1 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Jasa Instalasi & Maintenance <span className="text-primary">Listrik</span> di Manado
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-muted sm:text-lg">
            Instalasi listrik rumah & bangunan usaha, perbaikan, maintenance rutin, hingga
            <span className="text-ink font-semibold"> instalasi & perawatan solar panel (PLTS)</span>.
            Dikerjakan tim berpengalaman — rapi, aman, dan bergaransi.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <WhatsAppButton
              number={WA}
              text="Halo, saya ingin konsultasi kebutuhan listrik/solar panel di Manado."
              size="lg"
            >
              Chat WhatsApp — {WA_TAMPIL}
            </WhatsAppButton>
            <Button href="#galeri" variant="secondary" size="lg">
              Lihat Hasil Pekerjaan
            </Button>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted">
            <span>✓ Survei & konsultasi gratis</span>
            <span>✓ Harga transparan</span>
            <span>✓ Pekerjaan bergaransi</span>
            <span>✓ Melayani Manado & sekitarnya</span>
          </div>
        </div>
      </section>

      {/* LAYANAN */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading
          title="Layanan Kami"
          sub="Dari satu titik lampu sampai instalasi gedung dan PLTS — samua torang kerjakan."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LAYANAN.map((l) => (
            <Card key={l.nama} hover className="flex flex-col p-5">
              <span className="text-3xl" aria-hidden>{l.icon}</span>
              <h3 className="mt-3 font-bold">{l.nama}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{l.desc}</p>
              <a
                href={wa(l.nama.toLowerCase())}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-wa hover:brightness-125"
              >
                Tanya layanan ini →
              </a>
            </Card>
          ))}
        </div>
      </section>

      {/* DIPERCAYA */}
      <section className="border-y border-line bg-surface/60">
        <div className="mx-auto max-w-6xl px-4 py-10 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-muted">
            Telah dipercaya mengerjakan
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            {DIPERCAYA.map((d) => (
              <span key={d} className="rounded-full border border-line bg-card px-4 py-1.5 text-sm font-medium">
                {d}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* GALERI */}
      <section id="galeri" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
        <SectionHeading
          title="Galeri Pekerjaan Kami"
          sub="Dokumentasi asli dari lapangan — klik foto untuk memperbesar."
        />
        <GaleriLightbox items={GALERI} />
      </section>

      {/* CARA KERJA */}
      <section className="border-y border-line bg-surface/60">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <SectionHeading title="Cara Kerjanya Gampang" sub="Dari chat pertama sampai pekerjaan beres." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LANGKAH.map((s) => (
              <Card key={s.no} className="relative overflow-hidden p-5">
                <span className="absolute -right-2 -top-6 text-8xl font-extrabold text-line/60" aria-hidden>
                  {s.no}
                </span>
                <span className="relative flex size-9 items-center justify-center rounded-xl bg-primary font-bold text-[#0b1220]">
                  {s.no}
                </span>
                <h3 className="relative mt-3 font-bold">{s.judul}</h3>
                <p className="relative mt-1.5 text-sm text-muted">{s.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* KEUNGGULAN */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading title="Kenapa Pilih Kami?" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {KEUNGGULAN.map((k) => (
            <div key={k.judul} className="flex gap-3.5 rounded-2xl border border-line bg-card p-5">
              <span className="text-2xl" aria-hidden>{k.icon}</span>
              <div>
                <h3 className="font-bold">{k.judul}</h3>
                <p className="mt-1 text-sm text-muted">{k.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* AREA */}
      <section className="border-y border-line bg-surface/60">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <SectionHeading
            title="Area Layanan"
            sub="Berbasis di Manado — siap jalan ke lokasi Anda."
          />
          <div className="flex flex-wrap gap-2.5">
            {AREA.map((a) => (
              <span key={a} className="rounded-full border border-line bg-card px-4 py-2 text-sm">
                📍 {a}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-14">
        <SectionHeading title="Pertanyaan yang Sering Diajukan" />
        <FaqAccordion items={FAQS} />
      </section>

      {/* CTA FINAL */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/15 via-card to-card p-8 text-center sm:p-12">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Ada kebutuhan listrik atau solar panel?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted">
            Konsultasi dulu saja — gratis. Ceritakan kebutuhan Anda, torang bantu carikan solusi
            paling pas dengan budget Anda.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <WhatsAppButton
              number={WA}
              text="Halo, saya ingin konsultasi kebutuhan listrik/solar panel di Manado."
              size="lg"
            >
              Chat WhatsApp — {WA_TAMPIL}
            </WhatsAppButton>
          </div>
          <p className="mt-4 text-xs text-muted">Setiap hari 08.00 – 21.00 WITA · Balasan cepat</p>
        </div>
      </section>

      {/* FLOATING WA */}
      <a
        href={wa("jasa listrik / solar panel")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat WhatsApp ${WA_TAMPIL}`}
        className="fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 rounded-full bg-wa py-3 pl-3.5 pr-5 font-semibold text-[#06281a] shadow-[0_8px_30px_-6px_rgba(37,211,102,0.6)] transition-transform hover:scale-105"
      >
        <svg viewBox="0 0 24 24" className="size-6 fill-current" aria-hidden>
          <path d="M12.04 2c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L2.05 22l5.3-1.39a9.87 9.87 0 0 0 4.69 1.19h.01c5.46 0 9.9-4.44 9.9-9.9 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm4.52 13.97c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z" />
        </svg>
        <span className="hidden sm:inline">Chat Kami</span>
      </a>
    </div>
  );
}
