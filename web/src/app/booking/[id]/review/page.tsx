import type { Metadata } from "next";
import { apiOrNull } from "@/lib/api";
import type {
  Booking,
  BookingHistoryItem,
  Review,
  TechnicianFull,
} from "@/lib/types";
import { scheduleLabel } from "@/lib/format";
import ReviewCard from "@/components/ReviewCard";
import ReviewForm from "@/components/booking/ReviewForm";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

export const metadata: Metadata = {
  title: "Beri Ulasan",
  description:
    "Bagikan pengalaman Anda menggunakan jasa teknisi Samua Jasa — ulasan Anda membantu pelanggan lain di Manado.",
};

interface BookingDetail {
  booking: Booking;
  history: BookingHistoryItem[];
  technician?: TechnicianFull | null;
  review?: Review | null;
}

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await apiOrNull<BookingDetail>(`/bookings/${id}`);

  if (!data?.booking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <EmptyState
          icon="🧾"
          title="Booking tidak ditemukan"
          desc="Booking tidak ada atau tautan yang Anda buka salah."
          action={<Button href="/">Kembali ke Beranda</Button>}
        />
      </div>
    );
  }

  const { booking, technician, review } = data;

  if (review) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Ulasan Anda
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Booking {booking.code} sudah Anda ulas. Terima kasih!
        </p>
        <div className="mt-6">
          <ReviewCard review={review} />
        </div>
        <div className="mt-6">
          <Button variant="secondary" href={`/booking/${booking.id}`}>
            ← Kembali ke Detail Booking
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
        Bagaimana pengalaman Anda?
      </h1>
      <p className="mt-1.5 text-sm text-muted">
        Penilaian Anda membantu menjaga kualitas teknisi di Samua Jasa.
      </p>

      {/* Ringkasan booking singkat */}
      <div className="mt-5 flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
        {technician ? (
          <Avatar name={technician.businessName} color={technician.avatarColor} size="sm" />
        ) : (
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-card2"
            aria-hidden
          >
            🔧
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">
            {technician?.businessName ?? "Teknisi Samua Jasa"}
          </p>
          <p className="truncate text-xs text-muted">
            {booking.code} · {booking.serviceName ?? booking.need} ·{" "}
            {scheduleLabel(booking.scheduleType, booking.scheduleDate, booking.scheduleTime)}
          </p>
        </div>
      </div>

      <div className="mt-6">
        <ReviewForm bookingId={booking.id} />
      </div>
    </div>
  );
}
