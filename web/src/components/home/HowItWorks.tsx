const LANGKAH = [
  {
    title: "Pilih Jasa",
    desc: "Telusuri kategori atau ketik langsung jasa yang Anda butuhkan.",
  },
  {
    title: "Jelaskan Masalah",
    desc: "Isi detail masalah, alamat, dan jadwal kunjungan yang Anda inginkan.",
  },
  {
    title: "Pilih Teknisi",
    desc: "Bandingkan rating, harga, dan ulasan — lalu pesan teknisi pilihan Anda.",
  },
  {
    title: "Beres & Ulas",
    desc: "Pekerjaan selesai, bayar sesuai kesepakatan, dan beri ulasan Anda.",
  },
];

/** Section "Cara Kerja" — 4 langkah dengan angka besar. */
export default function HowItWorks() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {LANGKAH.map((l, i) => (
        <div
          key={l.title}
          className="relative overflow-hidden rounded-2xl border border-line bg-card p-5"
        >
          <span
            className="pointer-events-none absolute -right-2 -top-4 text-[5.5rem] font-extrabold leading-none text-primary/10"
            aria-hidden
          >
            {i + 1}
          </span>
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary/15 text-sm font-bold text-primary">
            {i + 1}
          </span>
          <h3 className="mt-3 font-bold">{l.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{l.desc}</p>
        </div>
      ))}
    </div>
  );
}
