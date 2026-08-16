import type { Metadata } from "next";
import { apiOrNull } from "@/lib/api";
import type { Meta } from "@/lib/types";
import EmergencyFinder, { EMERGENCY_NEEDS } from "@/components/booking/EmergencyFinder";
import WhatsAppButton from "@/components/WhatsAppButton";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";

export const metadata: Metadata = {
  title: "Teknisi Listrik Darurat Manado",
  description:
    "Listrik mati, korsleting, atau MCB turun terus? Panggil teknisi listrik darurat terdekat di Manado — respons cepat, teknisi terverifikasi.",
};

export default async function DaruratPage() {
  const meta = await apiOrNull<Meta>("/meta");

  return (
    <div>
      {/* Hero darurat */}
      <section className="border-b border-line bg-gradient-to-b from-danger/15 via-surface to-bg">
        <div className="mx-auto max-w-3xl px-4 py-10 text-center sm:py-14">
          <Badge variant="danger">Layanan Darurat</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            ⚡ Butuh Teknisi <span className="text-danger">Sekarang?</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Jangan panik. Pilih lokasi dan masalah Anda — kami langsung carikan teknisi
            darurat terdekat yang siap berangkat saat ini juga.
          </p>
          <div className="mx-auto mt-6 grid max-w-2xl grid-cols-2 gap-2 sm:grid-cols-3">
            {EMERGENCY_NEEDS.map((n) => (
              <div
                key={n.label}
                className="flex items-center gap-2 rounded-xl border border-line bg-card px-3 py-2.5 text-left"
              >
                <span className="text-lg" aria-hidden>
                  {n.icon}
                </span>
                <span className="text-xs font-medium leading-tight">{n.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-8">
        {meta && meta.areas.length > 0 ? (
          <EmergencyFinder areas={meta.areas} />
        ) : (
          <EmptyState
            icon="⚡"
            title="Layanan darurat sedang tidak dapat diakses"
            desc="Server sedang tidak dapat dihubungi. Muat ulang halaman atau buat booking biasa."
            action={<Button href="/booking/new?darurat=1">Buat Booking Darurat</Button>}
          />
        )}

        {/* Cara kerja singkat */}
        <Card className="mt-6 p-4 sm:p-6">
          <p className="mb-4 text-sm font-bold">Bagaimana cara kerjanya?</p>
          <ol className="space-y-3">
            {[
              "Pilih kecamatan dan masalah listrik yang Anda alami.",
              "Kami tampilkan teknisi darurat terdekat beserta estimasi waktu tiba.",
              "Terima teknisi, lengkapi kontak singkat — teknisi langsung berangkat.",
            ].map((s, i) => (
              <li key={s} className="flex items-start gap-3 text-sm">
                <span
                  className="flex size-6 shrink-0 items-center justify-center rounded-full bg-danger/15 text-xs font-bold text-danger"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <span className="text-muted">{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-xs leading-relaxed text-accent">
            ⚠️ Keselamatan dulu: bila ada percikan api atau bau terbakar, matikan MCB utama
            dan jauhi sumber listrik sambil menunggu teknisi tiba.
          </p>
        </Card>

        {/* Fallback WA admin */}
        {meta?.settings.whatsappAdmin && (
          <Card className="mt-6 flex flex-col items-center gap-3 p-4 text-center sm:flex-row sm:justify-between sm:p-5 sm:text-left">
            <div>
              <p className="text-sm font-semibold">Kesulitan menggunakan formulir?</p>
              <p className="mt-0.5 text-xs text-muted">
                Hubungi admin Samua Jasa — kami bantu carikan teknisi secara manual.
              </p>
            </div>
            <WhatsAppButton
              number={meta.settings.whatsappAdmin}
              text="Halo, saya butuh teknisi listrik DARURAT di Manado sekarang. Mohon bantuannya."
              className="shrink-0"
            >
              Chat Admin
            </WhatsAppButton>
          </Card>
        )}
      </div>
    </div>
  );
}
