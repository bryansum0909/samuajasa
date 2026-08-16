import Button from "@/components/ui/Button";

const MASALAH_DARURAT = [
  "Listrik padam total",
  "Korsleting / bau terbakar",
  "MCB sering turun",
  "Kabel terkelupas berbahaya",
];

/** Banner darurat mencolok — mengarah ke flow /darurat. */
export default function EmergencyBanner() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-accent/50 bg-gradient-to-r from-accent/15 via-card to-card p-6 sm:p-8">
      <div
        className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-accent/20 blur-3xl"
        aria-hidden
      />
      <div className="relative flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
            <span aria-hidden>⚡</span> BUTUH TEKNISI SEKARANG?
          </h2>
          <p className="mt-2 text-sm text-muted">
            Teknisi darurat siap meluncur ke lokasi Anda untuk:
          </p>
          <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
            {MASALAH_DARURAT.map((m) => (
              <li key={m} className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-accent" aria-hidden />
                {m}
              </li>
            ))}
          </ul>
        </div>
        <Button href="/darurat" size="lg" className="shrink-0 w-full md:w-auto">
          Panggil Teknisi Sekarang
        </Button>
      </div>
    </div>
  );
}
