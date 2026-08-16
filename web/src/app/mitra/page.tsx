import type { Metadata } from "next";
import Link from "next/link";
import { apiOrNull } from "@/lib/api";
import { rupiah, timeAgo } from "@/lib/format";
import type { Meta, TechOverview } from "@/lib/types";
import AvailabilityToggle from "@/components/mitra/AvailabilityToggle";
import ReviewCard from "@/components/ReviewCard";
import WhatsAppButton from "@/components/WhatsAppButton";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import Stat from "@/components/ui/Stat";

export const metadata: Metadata = {
  title: "Dashboard Mitra",
  description:
    "Ringkasan performa mitra Samua Jasa: status ketersediaan, statistik pekerjaan, pendapatan, ulasan, dan notifikasi terbaru.",
};

export default async function MitraOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ baru?: string }>;
}) {
  const { baru } = await searchParams;
  const [overview, meta] = await Promise.all([
    apiOrNull<TechOverview>("/tech/overview"),
    apiOrNull<Meta>("/meta"),
  ]);

  if (!overview) {
    return (
      <EmptyState
        icon="⚡"
        title="Data belum dapat dimuat"
        desc="Kami tidak dapat mengambil data dashboard Anda saat ini. Muat ulang halaman sebentar lagi."
      />
    );
  }

  const { profile, stats, recentReviews, notifications } = overview;
  const waAdmin = meta?.settings.whatsappAdmin;

  return (
    <div className="space-y-8">
      {baru ? (
        <div className="rounded-2xl border border-primary/30 bg-primary/10 p-4 sm:p-5">
          <p className="text-sm font-semibold text-primary">Pendaftaran diterima! 🎉</p>
          <p className="mt-1 text-sm text-ink/90">
            Profil Anda menunggu verifikasi admin — lengkapi dokumen via WhatsApp admin.
          </p>
          {waAdmin && (
            <div className="mt-3">
              <WhatsAppButton
                number={waAdmin}
                text="Halo Admin Samua Jasa, saya mitra baru dan ingin melengkapi dokumen verifikasi."
                size="sm"
              >
                Hubungi Admin
              </WhatsAppButton>
            </div>
          )}
        </div>
      ) : profile.status === "pending" ? (
        <div className="rounded-2xl border border-accent/30 bg-accent/10 p-4 sm:p-5">
          <p className="text-sm font-semibold text-accent">Menunggu verifikasi admin</p>
          <p className="mt-1 text-sm text-ink/90">
            Profil Anda belum tampil di pencarian customer. Lengkapi dokumen verifikasi via
            WhatsApp admin agar akun segera diverifikasi.
          </p>
          {waAdmin && (
            <div className="mt-3">
              <WhatsAppButton
                number={waAdmin}
                text="Halo Admin Samua Jasa, saya ingin melengkapi dokumen verifikasi akun mitra saya."
                size="sm"
              >
                Hubungi Admin
              </WhatsAppButton>
            </div>
          )}
        </div>
      ) : null}

      <AvailabilityToggle available={profile.available} />

      <section>
        <SectionHeading title="Statistik Anda" sub={`Performa ${profile.businessName}`} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Stat label="Pekerjaan Selesai" value={stats.jobsDone} icon="🧰" />
          <Stat
            label="Rating"
            value={stats.rating > 0 ? `★ ${stats.rating.toFixed(1)}` : "Baru"}
            icon="⭐"
            accent
          />
          <Stat label="Ulasan" value={stats.reviewCount} icon="💬" />
          <Stat label="Pendapatan Bulan Ini" value={rupiah(stats.earningsMonth)} icon="💰" accent />
          <Stat label="Booking Aktif" value={stats.activeBookings} icon="📋" />
          <Stat label="Job Terbuka" value={stats.openJobs} icon="🔎" />
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <SectionHeading
            title="Ulasan Terbaru"
            action={
              <Link href="/mitra/booking" className="text-sm font-medium text-primary hover:underline">
                Lihat booking →
              </Link>
            }
          />
          {recentReviews.length === 0 ? (
            <EmptyState
              icon="💬"
              title="Belum ada ulasan"
              desc="Selesaikan pekerjaan pertama Anda untuk mulai mengumpulkan ulasan customer."
            />
          ) : (
            <div className="space-y-3">
              {recentReviews.slice(0, 3).map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionHeading title="Notifikasi Terakhir" />
          {notifications.length === 0 ? (
            <EmptyState
              icon="🔔"
              title="Belum ada notifikasi"
              desc="Pemberitahuan booking baru dan info penting akan muncul di sini."
            />
          ) : (
            <Card className="divide-y divide-line">
              {notifications.slice(0, 6).map((n) => (
                <div key={n.id} className="flex items-start gap-3 p-4">
                  <span
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${n.read ? "bg-line" : "bg-primary"}`}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{n.title}</p>
                    <p className="mt-0.5 text-sm text-muted">{n.body}</p>
                    <p className="mt-1 text-xs text-muted/70">{timeAgo(n.createdAt)}</p>
                  </div>
                </div>
              ))}
            </Card>
          )}
        </section>
      </div>
    </div>
  );
}
