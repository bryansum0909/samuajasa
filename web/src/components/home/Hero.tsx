import Link from "next/link";
import Button from "@/components/ui/Button";
import SearchBar from "@/components/SearchBar";

const CONTOH_PENCARIAN = [
  "Perbaikan listrik",
  "Pasang lampu",
  "Service AC",
  "Perbaikan keran",
];

const TRUST = ["Teknisi Terverifikasi", "Harga Transparan", "Booking < 2 Menit"];

/** Section hero homepage: headline, CTA besar, search bar, chip contoh pencarian. */
export default function Hero({ areas }: { areas: { slug: string; name: string }[] }) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="absolute inset-0 hero-grid" aria-hidden />
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(250,204,21,0.12),transparent_70%)]"
        aria-hidden
      />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 pb-14 pt-12 text-center sm:pb-20 sm:pt-20">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-medium text-primary">
          ⚡ Platform Jasa Lokal Manado
        </span>

        <h1 className="mt-5 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Butuh <span className="text-primary">Teknisi</span>? Cari Jasa{" "}
          <span className="text-primary">Terpercaya</span> di Manado.
        </h1>
        <p className="mt-4 max-w-xl text-base text-muted sm:text-lg">
          Mulai dari instalasi listrik hingga berbagai kebutuhan rumah dan bisnis.
          Pesan teknisi lokal dengan mudah.
        </p>

        <div className="mt-7 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Button href="/services" size="lg">
            Cari Jasa
          </Button>
          <Button href="/daftar-teknisi" variant="secondary" size="lg">
            Jadi Penyedia Jasa
          </Button>
        </div>

        <div className="mt-9 w-full max-w-3xl">
          <SearchBar areas={areas} hero />
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-muted">Populer:</span>
            {CONTOH_PENCARIAN.map((c) => (
              <Link
                key={c}
                href={`/cari?q=${encodeURIComponent(c)}`}
                className="rounded-full border border-line bg-card px-3 py-1 text-xs text-muted transition-colors hover:border-primary/50 hover:text-primary"
              >
                {c}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted sm:text-sm">
          {TRUST.map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5">
              <span className="text-success" aria-hidden>✓</span> {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
