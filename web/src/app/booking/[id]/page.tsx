import type { Metadata } from "next";
import Link from "next/link";
import { apiOrNull } from "@/lib/api";
import type {
  Booking,
  BookingHistoryItem,
  BookingStatus,
  Review,
  TechnicianFull,
} from "@/lib/types";
import {
  buildWaBookingText,
  rupiah,
  scheduleLabel,
  STATUS_META,
  tanggalID,
} from "@/lib/format";
import BookingTimeline from "@/components/BookingTimeline";
import ReviewCard from "@/components/ReviewCard";
import WhatsAppButton from "@/components/WhatsAppButton";
import CancelBookingForm from "@/components/booking/CancelBookingForm";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Rating from "@/components/ui/Rating";
import StatusPill from "@/components/ui/StatusPill";

export const metadata: Metadata = {
  title: "Detail Booking",
  description:
    "Pantau status booking teknisi Anda di Samua Jasa — timeline pengerjaan, jadwal kunjungan, dan kontak teknisi.",
};

interface BookingDetail {
  booking: Booking;
  history: BookingHistoryItem[];
  technician?: TechnicianFull | null;
  review?: Review | null;
}

/** Status yang masih boleh dibatalkan (sebelum pekerjaan dimulai). */
const CANCELLABLE: BookingStatus[] = [
  "requested",
  "technician_found",
  "accepted",
  "scheduled",
  "on_the_way",
  "arrived",
];

type SP = { [key: string]: string | string[] | undefined };

export default async function BookingDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SP>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const data = await apiOrNull<BookingDetail>(`/bookings/${id}`);

  if (!data?.booking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <EmptyState
          icon="🧾"
          title="Booking tidak ditemukan"
          desc="Booking tidak ada atau tautan yang Anda buka salah. Periksa kembali kode booking Anda."
          action={<Button href="/">Kembali ke Beranda</Button>}
        />
      </div>
    );
  }

  const { booking, history, technician, review } = data;
  const meta = STATUS_META[booking.status] ?? STATUS_META.requested;
  const canReview =
    (booking.status === "completed" || booking.status === "confirmed") && !review;
  const canCancel = CANCELLABLE.includes(booking.status);
  const layanan = booking.serviceName ?? booking.need;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* Banner sukses */}
      {sp.baru && (
        <div className="mb-6 rounded-2xl border border-success/30 bg-success/10 px-4 py-4 sm:px-5">
          <p className="font-semibold text-success">✓ Booking berhasil dibuat!</p>
          <p className="mt-0.5 text-sm text-muted">
            Simpan kode booking Anda:{" "}
            <span className="font-semibold text-ink">{booking.code}</span>. Teknisi akan
            segera menghubungi Anda melalui WhatsApp.
          </p>
        </div>
      )}
      {sp.ulasan && (
        <div className="mb-6 rounded-2xl border border-success/30 bg-success/10 px-4 py-4 sm:px-5">
          <p className="font-semibold text-success">✓ Ulasan terkirim. Terima kasih!</p>
          <p className="mt-0.5 text-sm text-muted">
            Ulasan Anda membantu pelanggan lain menemukan teknisi terbaik.
          </p>
        </div>
      )}

      {/* Header kode booking */}
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-widest text-muted">
          Kode Booking
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {booking.code}
          </h1>
          <StatusPill status={booking.status} />
          {booking.emergency && <Badge variant="danger">⚡ Darurat</Badge>}
        </div>
        <p className="mt-2 text-sm text-muted">{meta.desc}</p>
        <p className="mt-1 text-xs text-muted/70">
          Dibuat {tanggalID(booking.createdAt, true)}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Kolom utama */}
        <div className="space-y-6">
          <Card className="p-4 sm:p-6">
            <h2 className="mb-4 text-base font-bold">Rincian Pesanan</h2>
            <dl className="space-y-3">
              <InfoRow label="Kebutuhan" value={booking.need} />
              {booking.serviceName && (
                <InfoRow label="Layanan" value={booking.serviceName} />
              )}
              <InfoRow
                label="Jadwal"
                value={scheduleLabel(
                  booking.scheduleType,
                  booking.scheduleDate,
                  booking.scheduleTime
                )}
              />
              <InfoRow
                label="Alamat"
                value={`${booking.address}${booking.areaName ? `, ${booking.areaName}` : ""}`}
              />
              {booking.landmark && <InfoRow label="Patokan" value={booking.landmark} />}
              {booking.finalPrice != null ? (
                <InfoRow label="Harga Final" value={rupiah(booking.finalPrice)} accent />
              ) : (
                <InfoRow
                  label="Estimasi Harga"
                  value={
                    booking.priceEstimate != null
                      ? rupiah(booking.priceEstimate)
                      : "Ditentukan setelah pengecekan teknisi"
                  }
                  accent={booking.priceEstimate != null}
                />
              )}
            </dl>
            {booking.description && (
              <div className="mt-4 rounded-xl border border-line bg-surface px-4 py-3">
                <p className="text-xs text-muted">Deskripsi masalah</p>
                <p className="mt-1 text-sm leading-relaxed">{booking.description}</p>
              </div>
            )}
          </Card>

          <Card className="p-4 sm:p-6">
            <h2 className="mb-5 text-base font-bold">Status Pengerjaan</h2>
            {history.length > 0 ? (
              <BookingTimeline history={history} status={booking.status} />
            ) : (
              <p className="text-sm text-muted">Belum ada riwayat status.</p>
            )}
          </Card>

          {review && (
            <div>
              <h2 className="mb-3 text-base font-bold">Ulasan Anda</h2>
              <ReviewCard review={review} />
            </div>
          )}
        </div>

        {/* Kolom aksi */}
        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-4 sm:p-5">
            <p className="mb-3 text-sm font-bold">Teknisi Anda</p>
            {technician ? (
              <>
                <Link
                  href={`/teknisi/${technician.slug}`}
                  className="group flex items-center gap-3"
                >
                  <Avatar name={technician.businessName} color={technician.avatarColor} />
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-semibold group-hover:text-primary">
                        {technician.businessName}
                      </span>
                      {technician.verified && <Badge variant="verified">✓</Badge>}
                    </span>
                    <Rating
                      value={technician.rating}
                      count={technician.reviewCount}
                      className="mt-0.5 !text-xs"
                    />
                  </span>
                </Link>
                {technician.whatsapp && (
                  <div className="mt-4">
                    <WhatsAppButton
                      number={technician.whatsapp}
                      text={buildWaBookingText({
                        nama: booking.customerName,
                        layanan,
                        area: booking.areaName,
                        kode: booking.code,
                      })}
                      full
                    >
                      Chat Teknisi via WhatsApp
                    </WhatsAppButton>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted">
                Teknisi sedang dicarikan oleh Samua Jasa. Anda akan dihubungi begitu
                teknisi ditemukan.
              </p>
            )}
          </Card>

          {canReview && (
            <Button size="lg" full href={`/booking/${booking.id}/review`}>
              ⭐ Beri Ulasan
            </Button>
          )}

          {canCancel && (
            <Card className="p-4 sm:p-5">
              <CancelBookingForm bookingId={booking.id} />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoRow({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className={`text-right font-medium ${accent ? "text-primary" : ""}`}>{value}</dd>
    </div>
  );
}
