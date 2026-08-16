import type { Metadata } from "next";
import { apiOrNull } from "@/lib/api";
import { rupiah, scheduleLabel } from "@/lib/format";
import type { Booking, BookingStatus } from "@/lib/types";
import BookingActions from "@/components/mitra/BookingActions";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import StatusPill from "@/components/ui/StatusPill";

export const metadata: Metadata = {
  title: "Booking Saya — Mitra",
  description:
    "Kelola booking yang masuk untuk Anda sebagai mitra Samua Jasa: terima, jadwalkan, dan perbarui status pekerjaan.",
};

const HISTORY_STATUSES: BookingStatus[] = ["completed", "reviewed", "cancelled"];

function BookingCard({ booking }: { booking: Booking }) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-sm font-semibold text-primary">{booking.code}</span>
        <StatusPill status={booking.status} />
      </div>

      <h3 className="mt-3 text-base font-semibold">{booking.need}</h3>
      {booking.serviceName && <p className="text-sm text-muted">{booking.serviceName}</p>}

      <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
        <div className="flex gap-2">
          <dt className="shrink-0 text-muted">Customer:</dt>
          <dd className="min-w-0">
            <span className="font-medium">{booking.customerName}</span>{" "}
            <span className="text-muted">({booking.customerPhone})</span>
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="shrink-0 text-muted">Jadwal:</dt>
          <dd>{scheduleLabel(booking.scheduleType, booking.scheduleDate, booking.scheduleTime)}</dd>
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <dt className="shrink-0 text-muted">Alamat:</dt>
          <dd className="min-w-0">
            {booking.address}
            {booking.areaName && <span className="text-muted"> — {booking.areaName}</span>}
            {booking.landmark && <span className="text-muted"> (patokan: {booking.landmark})</span>}
          </dd>
        </div>
        {booking.priceEstimate !== null && (
          <div className="flex gap-2">
            <dt className="shrink-0 text-muted">Estimasi:</dt>
            <dd className="font-semibold text-primary">{rupiah(booking.priceEstimate)}</dd>
          </div>
        )}
      </dl>

      <div className="mt-4 border-t border-line pt-4">
        <BookingActions
          bookingId={booking.id}
          status={booking.status}
          code={booking.code}
          need={booking.need}
          customerName={booking.customerName}
          customerPhone={booking.customerPhone}
        />
      </div>
    </Card>
  );
}

export default async function MitraBookingPage() {
  const data = await apiOrNull<{ items: Booking[] }>("/tech/bookings");

  if (!data) {
    return (
      <EmptyState
        icon="📋"
        title="Data booking belum dapat dimuat"
        desc="Kami tidak dapat mengambil daftar booking Anda saat ini. Muat ulang halaman sebentar lagi."
      />
    );
  }

  const aktif = data.items.filter((b) => !HISTORY_STATUSES.includes(b.status));
  const riwayat = data.items.filter((b) => HISTORY_STATUSES.includes(b.status));

  return (
    <div className="space-y-10">
      <section>
        <SectionHeading
          title="Booking Aktif"
          sub={`${aktif.length} booking sedang berjalan — perbarui statusnya agar customer selalu tahu.`}
        />
        {aktif.length === 0 ? (
          <EmptyState
            icon="📭"
            title="Tidak ada booking aktif"
            desc="Booking baru dari customer akan muncul di sini. Pastikan status Anda AVAILABLE agar order masuk."
          />
        ) : (
          <div className="space-y-4">
            {aktif.map((b) => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionHeading title="Riwayat" sub="Booking yang sudah selesai atau dibatalkan." />
        {riwayat.length === 0 ? (
          <EmptyState icon="🗂️" title="Belum ada riwayat" desc="Booking yang selesai akan tercatat di sini." />
        ) : (
          <div className="space-y-4">
            {riwayat.map((b) => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
