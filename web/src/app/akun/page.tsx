import type { Metadata } from "next";
import Link from "next/link";
import { apiOrNull } from "@/lib/api";
import type { Booking, BookingStatus, Notification } from "@/lib/types";
import { timeAgo } from "@/lib/format";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Stat from "@/components/ui/Stat";
import BookingItem from "@/components/account/BookingItem";

export const metadata: Metadata = {
  title: "Akun Saya",
  description:
    "Ringkasan akun Samua Jasa Anda: booking aktif, pekerjaan selesai, dan notifikasi terbaru.",
};

const DONE_STATUSES: BookingStatus[] = ["completed", "confirmed", "reviewed"];

export default async function AkunPage() {
  const [bookingsRes, notifRes] = await Promise.all([
    apiOrNull<{ items: Booking[] }>("/me/bookings"),
    apiOrNull<{ items: Notification[]; unread: number }>("/me/notifications"),
  ]);

  const bookings = bookingsRes?.items ?? [];
  const active = bookings.filter(
    (b) => b.status !== "cancelled" && !DONE_STATUSES.includes(b.status)
  );
  const done = bookings.filter((b) => DONE_STATUSES.includes(b.status));
  const unreviewed = bookings.filter(
    (b) => b.status === "completed" || b.status === "confirmed"
  );
  const notifications = (notifRes?.items ?? []).slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Statistik ringkas */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <Stat label="Booking Aktif" value={active.length} icon="⚡" accent />
        <Stat label="Selesai" value={done.length} icon="✅" />
        <Stat label="Belum Diulas" value={unreviewed.length} icon="⭐" />
      </div>

      {/* Booking aktif */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Booking Aktif</h2>
          <Link href="/akun/booking" className="text-sm font-semibold text-primary hover:underline">
            Lihat semua →
          </Link>
        </div>
        {bookingsRes === null ? (
          <EmptyState
            icon="📡"
            title="Data belum dapat dimuat"
            desc="Kami tidak dapat terhubung ke server. Coba muat ulang halaman sebentar lagi."
          />
        ) : active.length === 0 ? (
          <EmptyState
            icon="🔌"
            title="Tidak ada booking aktif"
            desc="Butuh jasa? Tinggal pesan — teknisi terverifikasi siap membantu Anda."
            action={<Button href="/services">Cari Jasa</Button>}
          />
        ) : (
          <div className="space-y-3">
            {active.slice(0, 3).map((b) => (
              <BookingItem key={b.id} booking={b} />
            ))}
          </div>
        )}
      </section>

      {/* Notifikasi terbaru */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Notifikasi Terbaru</h2>
          <Link
            href="/akun/notifikasi"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Lihat semua →
          </Link>
        </div>
        {notifications.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-surface/50 px-4 py-6 text-center text-sm text-muted">
            Belum ada notifikasi.
          </p>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n.id}
                className="flex items-start gap-3 rounded-2xl border border-line bg-card p-4"
              >
                <span
                  className={`mt-1.5 size-2 shrink-0 rounded-full ${n.read ? "bg-line" : "bg-primary"}`}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className={`text-sm ${n.read ? "" : "font-semibold"}`}>{n.title}</p>
                  <p className="mt-0.5 text-xs text-muted">{timeAgo(n.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
