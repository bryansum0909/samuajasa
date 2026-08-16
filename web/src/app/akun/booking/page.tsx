import type { Metadata } from "next";
import { apiOrNull } from "@/lib/api";
import type { Booking } from "@/lib/types";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import BookingItem from "@/components/account/BookingItem";

export const metadata: Metadata = {
  title: "Booking Saya",
  description: "Daftar semua booking jasa Anda di Samua Jasa beserta status terkininya.",
};

export default async function AkunBookingPage() {
  const res = await apiOrNull<{ items: Booking[] }>("/me/bookings");
  const bookings = res?.items ?? [];

  return (
    <div>
      <SectionHeading
        title="Booking Saya"
        sub="Semua pesanan jasa Anda, dari yang baru masuk sampai yang selesai."
        action={
          <Button href="/services" variant="secondary" size="sm">
            + Booking Baru
          </Button>
        }
      />

      {res === null ? (
        <EmptyState
          icon="📡"
          title="Data belum dapat dimuat"
          desc="Kami tidak dapat terhubung ke server. Coba muat ulang halaman sebentar lagi."
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon="📋"
          title="Belum ada booking"
          desc="Anda belum pernah memesan jasa. Yuk, cari teknisi terpercaya di sekitar Anda."
          action={<Button href="/services">Cari Jasa</Button>}
        />
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <BookingItem key={b.id} booking={b} />
          ))}
        </div>
      )}
    </div>
  );
}
