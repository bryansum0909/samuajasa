const ALASAN = [
  {
    icon: "⚡",
    title: "Cepat",
    desc: "Rata-rata teknisi merespon dalam hitungan menit, bukan hari.",
  },
  {
    icon: "🏠",
    title: "Lokal",
    desc: "Torang pe teknisi asli Manado — paham area dan kondisi lingkungan Anda.",
  },
  {
    icon: "💰",
    title: "Harga Transparan",
    desc: "Estimasi harga jelas sejak awal, tanpa biaya tersembunyi.",
  },
  {
    icon: "💬",
    title: "Bisa Chat WhatsApp",
    desc: "Koordinasi langsung dengan teknisi lewat WhatsApp, praktis dan cepat.",
  },
  {
    icon: "✅",
    title: "Teknisi Terverifikasi",
    desc: "Identitas dan keahlian teknisi diperiksa admin sebelum tampil.",
  },
  {
    icon: "📝",
    title: "Bisa Request Penawaran",
    desc: "Pasang kebutuhan Anda dan terima penawaran dari beberapa teknisi.",
  },
];

/** Section "Kenapa Samua Jasa" — 6 kartu keunggulan. */
export default function WhyUs() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {ALASAN.map((a) => (
        <div
          key={a.title}
          className="rounded-2xl border border-line bg-card p-5 transition-colors hover:border-primary/40"
        >
          <span
            className="inline-flex size-11 items-center justify-center rounded-xl bg-surface text-xl"
            aria-hidden
          >
            {a.icon}
          </span>
          <h3 className="mt-3 font-bold">{a.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{a.desc}</p>
        </div>
      ))}
    </div>
  );
}
