import Link from "next/link";

const LAYANAN = [
  { href: "/jasainstalasilistrikmanado", label: "Layanan Kami: Instalasi Listrik & Solar Panel" },
  { href: "/jasa-listrik-manado", label: "Jasa Listrik Manado" },
  { href: "/jasa-instalasi-listrik-manado", label: "Instalasi Listrik Manado" },
  { href: "/teknisi-listrik-manado", label: "Teknisi Listrik Manado" },
  { href: "/services/listrik", label: "Semua Jasa Listrik" },
  { href: "/darurat", label: "Emergency Listrik 24 Jam" },
];

const AREA = [
  { href: "/jasa-listrik-malalayang", label: "Listrik Malalayang" },
  { href: "/jasa-listrik-wanea", label: "Listrik Wanea" },
  { href: "/jasa-listrik-sario", label: "Listrik Sario" },
  { href: "/jasa-listrik-mapanget", label: "Listrik Mapanget" },
  { href: "/jasa-listrik-wenang", label: "Listrik Wenang" },
];

const PERUSAHAAN = [
  { href: "/services", label: "Kategori Jasa" },
  { href: "/jobs", label: "Pasang Kebutuhan" },
  { href: "/daftar-teknisi", label: "Jadi Penyedia Jasa" },
  { href: "/blog", label: "Blog & Tips" },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-lg font-extrabold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-base text-[#0b1220]">⚡</span>
            Samua<span className="text-primary">Jasa</span>
          </div>
          <p className="mt-3 text-sm text-muted">
            Butuh Jasa? Tinggal Pesan. Platform jasa lokal untuk Manado dan
            sekitarnya — teknisi lokal, solusi cepat.
          </p>
          <p className="mt-4 text-xs text-muted">
            Area layanan: Kota Manado, Sulawesi Utara
          </p>
        </div>

        {[
          { title: "Layanan", links: LAYANAN },
          { title: "Area", links: AREA },
          { title: "Samua Jasa", links: PERUSAHAAN },
        ].map((col) => (
          <div key={col.title}>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">
              {col.title}
            </h3>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-muted transition-colors hover:text-primary">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">
        © 2026 Samua Jasa — Teknisi Lokal, Solusi Cepat. Manado, Sulawesi Utara.
      </div>
    </footer>
  );
}
