import Button from "@/components/ui/Button";

/** CTA penutup homepage. */
export default function FinalCta() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-card p-8 text-center sm:p-12">
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-40 w-2/3 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
        aria-hidden
      />
      <div className="relative">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Butuh Jasa? <span className="text-primary">Tinggal Pesan.</span>
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-muted sm:text-base">
          Ribuan pekerjaan sudah dibereskan teknisi lokal lewat Samua Jasa.
          Sekarang giliran kebutuhan Anda.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href="/services" size="lg">
            Cari Jasa
          </Button>
          <Button href="/jobs" variant="secondary" size="lg">
            Pasang Kebutuhan
          </Button>
        </div>
      </div>
    </div>
  );
}
