import Link from "next/link";
import type { Booking } from "@/lib/types";
import { scheduleLabel } from "@/lib/format";
import StatusPill from "@/components/ui/StatusPill";

/** Kartu ringkas satu booking untuk daftar di dashboard customer. */
export default function BookingItem({ booking }: { booking: Booking }) {
  return (
    <Link
      href={`/booking/${booking.id}`}
      className="block rounded-2xl border border-line bg-card p-4 transition-colors hover:border-primary/40 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold text-muted">{booking.code}</span>
        <StatusPill status={booking.status} />
      </div>
      <p className="mt-2 font-semibold">{booking.serviceName ?? booking.need}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        {booking.technicianName && <span>🔧 {booking.technicianName}</span>}
        <span>
          🗓️ {scheduleLabel(booking.scheduleType, booking.scheduleDate, booking.scheduleTime)}
        </span>
        {booking.areaName && <span>📍 {booking.areaName}</span>}
      </div>
    </Link>
  );
}
