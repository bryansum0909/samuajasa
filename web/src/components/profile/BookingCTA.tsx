import type { TechnicianFull } from "@/lib/types";
import { buildWaBookingText, rupiah } from "@/lib/format";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StickyCTA from "@/components/StickyCTA";
import WhatsAppButton from "@/components/WhatsAppButton";

function bookingHref(slug: string): string {
  return `/booking/new?teknisi=${encodeURIComponent(slug)}`;
}

function waText(t: TechnicianFull, areaName?: string | null): string {
  return buildWaBookingText({
    nama: "calon pelanggan",
    layanan: `jasa ${t.businessName}`,
    area: areaName ?? null,
  });
}

/** Panel pemesanan untuk kolom kanan desktop (dipasang di dalam wrapper sticky). */
export function BookingSidebar({
  technician,
  areaName,
}: {
  technician: TechnicianFull;
  areaName?: string | null;
}) {
  const t = technician;
  return (
    <Card className="p-5">
      <p className="text-sm text-muted">Harga mulai</p>
      <p className="mt-1 text-2xl font-bold text-primary">{rupiah(t.startingPrice)}</p>

      <div className="mt-5 space-y-3">
        <Button size="lg" full href={bookingHref(t.slug)}>
          Pesan Teknisi
        </Button>
        <WhatsAppButton full number={t.whatsapp} text={waText(t, areaName)} />
      </div>

      <ul className="mt-5 space-y-2 text-xs text-muted">
        {t.verified && (
          <li>
            <span aria-hidden className="text-success">✓</span> Teknisi terverifikasi Samua Jasa
          </li>
        )}
        <li>
          <span aria-hidden className="text-success">✓</span> Respon rata-rata ±{t.responseTimeMin} menit
        </li>
        <li>
          <span aria-hidden className="text-success">✓</span> Konsultasi kebutuhan gratis via WhatsApp
        </li>
      </ul>
    </Card>
  );
}

/** Bar CTA menempel di bawah layar untuk mobile. */
export function BookingStickyBar({
  technician,
  areaName,
}: {
  technician: TechnicianFull;
  areaName?: string | null;
}) {
  const t = technician;
  return (
    <StickyCTA>
      <div className="flex shrink-0 flex-col justify-center pr-1">
        <span className="text-[10px] uppercase tracking-wide text-muted">Mulai</span>
        <span className="whitespace-nowrap text-sm font-bold text-primary">
          {rupiah(t.startingPrice)}
        </span>
      </div>
      <WhatsAppButton
        number={t.whatsapp}
        text={waText(t, areaName)}
        className="shrink-0 px-3.5"
      >
        WA
      </WhatsAppButton>
      <Button href={bookingHref(t.slug)} className="min-w-0 flex-1">
        Pesan Teknisi
      </Button>
    </StickyCTA>
  );
}
