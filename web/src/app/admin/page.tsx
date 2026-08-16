import type { Metadata } from "next";
import Link from "next/link";
import { apiOrNull } from "@/lib/api";
import { rupiah } from "@/lib/format";
import type { AdminStats } from "@/lib/types";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Rating from "@/components/ui/Rating";
import SectionHeading from "@/components/ui/SectionHeading";
import Stat from "@/components/ui/Stat";
import ReviewCard from "@/components/ReviewCard";
import BarChart from "@/components/admin/BarChart";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  description: "Ringkasan operasional platform Samua Jasa: order, revenue, teknisi, dan ulasan terbaru.",
};

function HBarList({ items }: { items: { name: string; count: number }[] }) {
  if (items.length === 0) {
    return <p className="py-4 text-center text-sm text-muted">Belum ada data.</p>;
  }
  const max = Math.max(...items.map((i) => i.count), 1);
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.name}>
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="min-w-0 truncate">{item.name}</span>
            <span className="shrink-0 text-xs font-semibold text-muted">{item.count}</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${Math.max((item.count / max) * 100, 3)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function AdminDashboardPage() {
  const stats = await apiOrNull<AdminStats>("/admin/stats");

  if (!stats) {
    return (
      <>
        <SectionHeading title="Dashboard" sub="Ringkasan operasional Samua Jasa." />
        <EmptyState
          icon="📡"
          title="Statistik tidak dapat dimuat"
          desc="Server API belum merespons. Muat ulang halaman ini sebentar lagi."
        />
      </>
    );
  }

  return (
    <>
      <SectionHeading title="Dashboard" sub="Ringkasan operasional Samua Jasa." />

      {/* Statistik utama */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        <Stat label="Total Customer" value={stats.customers} icon="👥" />
        <Stat
          label="Total Teknisi"
          value={stats.technicians}
          icon="🧰"
          sub={stats.techPending > 0 ? `${stats.techPending} menunggu verifikasi` : "Semua terverifikasi"}
        />
        <Stat label="Total Order" value={stats.orders} icon="📦" />
        <Stat label="Order Hari Ini" value={stats.ordersToday} icon="📅" />
        <Stat label="Revenue" value={rupiah(stats.revenue)} icon="💰" accent />
        <Stat label="Komisi Platform" value={rupiah(stats.commission)} icon="🏦" accent />
        <Stat label="Order Pending" value={stats.pendingOrders} icon="⏳" />
        <Stat label="Order Selesai" value={stats.completedOrders} icon="✅" />
        <Stat label="Order Batal" value={stats.cancelledOrders} icon="🚫" />
      </div>

      {/* Grafik 14 hari */}
      <Card className="mt-6 p-5">
        <h2 className="text-base font-bold">Order 14 Hari Terakhir</h2>
        <div className="mt-4">
          <BarChart data={stats.ordersByDay} />
        </div>
      </Card>

      {/* Top services & areas */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 text-base font-bold">Layanan Terlaris</h2>
          <HBarList items={stats.topServices} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 text-base font-bold">Area Teramai</h2>
          <HBarList items={stats.topAreas} />
        </Card>
      </div>

      {/* Top teknisi & ulasan terbaru */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-2 text-base font-bold">Teknisi Terbaik</h2>
          {stats.topTechnicians.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">Belum ada data teknisi.</p>
          ) : (
            <ol className="divide-y divide-line">
              {stats.topTechnicians.map((t, i) => (
                <li key={t.slug} className="flex items-center gap-3 py-3">
                  <span className="w-5 shrink-0 text-sm font-bold text-muted">{i + 1}</span>
                  <Link
                    href={`/teknisi/${t.slug}`}
                    className="min-w-0 flex-1 truncate text-sm font-semibold hover:text-primary"
                  >
                    {t.businessName}
                  </Link>
                  <span className="shrink-0 text-xs text-muted">{t.jobsDone} pekerjaan</span>
                  <Rating value={t.rating} className="shrink-0" />
                </li>
              ))}
            </ol>
          )}
        </Card>
        <div>
          <h2 className="mb-3 text-base font-bold">Ulasan Terbaru</h2>
          {stats.recentReviews.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">Belum ada ulasan masuk.</p>
          ) : (
            <div className="space-y-3">
              {stats.recentReviews.slice(0, 4).map((r) => (
                <ReviewCard key={r.id} review={r} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
