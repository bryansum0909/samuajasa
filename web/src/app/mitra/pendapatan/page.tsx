import type { Metadata } from "next";
import { apiOrNull } from "@/lib/api";
import { rupiah, tanggalID } from "@/lib/format";
import type { Meta, Payment, PaymentMethod } from "@/lib/types";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import Stat from "@/components/ui/Stat";

export const metadata: Metadata = {
  title: "Pendapatan — Mitra",
  description:
    "Rekap pendapatan mitra Samua Jasa: total penghasilan, pendapatan bulan ini, dan riwayat pembayaran per booking.",
};

const METHOD_LABEL: Record<PaymentMethod, string> = {
  cash: "Tunai",
  transfer: "Transfer",
  qris: "QRIS",
};

const PAY_STATUS: Record<
  Payment["status"],
  { label: string; variant: "success" | "warning" | "danger" | "muted" }
> = {
  pending: { label: "Menunggu", variant: "warning" },
  paid: { label: "Dibayar", variant: "success" },
  refunded: { label: "Refund", variant: "muted" },
  failed: { label: "Gagal", variant: "danger" },
};

export default async function MitraPendapatanPage() {
  const [data, meta] = await Promise.all([
    apiOrNull<{ total: number; month: number; items: Payment[] }>("/tech/earnings"),
    apiOrNull<Meta>("/meta"),
  ]);

  if (!data) {
    return (
      <EmptyState
        icon="💰"
        title="Data pendapatan belum dapat dimuat"
        desc="Kami tidak dapat mengambil rekap pendapatan Anda saat ini. Muat ulang halaman sebentar lagi."
      />
    );
  }

  const persen = meta?.settings.commissionPercent ?? data.items[0]?.commissionPercent;

  return (
    <div className="space-y-6">
      <SectionHeading title="Pendapatan" sub="Rekap penghasilan Anda dari pekerjaan yang selesai." />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Stat label="Total Pendapatan" value={rupiah(data.total)} icon="💰" accent />
        <Stat label="Pendapatan Bulan Ini" value={rupiah(data.month)} icon="📈" />
      </div>

      {persen !== undefined && (
        <p className="rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
          Komisi platform {persen}% dipotong dari setiap transaksi.
        </p>
      )}

      {data.items.length === 0 ? (
        <EmptyState
          icon="🧾"
          title="Belum ada pembayaran"
          desc="Setiap booking yang Anda selesaikan akan tercatat sebagai pembayaran di sini."
        />
      ) : (
        <>
          {/* Tabel — desktop */}
          <Card className="hidden overflow-x-auto md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                  <th className="px-4 py-3 font-medium">Kode Booking</th>
                  <th className="px-4 py-3 font-medium">Tanggal</th>
                  <th className="px-4 py-3 font-medium">Nominal</th>
                  <th className="px-4 py-3 font-medium">Komisi Platform</th>
                  <th className="px-4 py-3 font-medium">Metode</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-mono font-semibold text-primary">
                      {p.bookingCode ?? p.bookingId}
                    </td>
                    <td className="px-4 py-3 text-muted">{tanggalID(p.createdAt)}</td>
                    <td className="px-4 py-3 font-semibold">{rupiah(p.amount)}</td>
                    <td className="px-4 py-3 text-muted">
                      {rupiah(p.commissionAmount)}{" "}
                      <span className="text-xs">({p.commissionPercent}%)</span>
                    </td>
                    <td className="px-4 py-3">{METHOD_LABEL[p.method] ?? p.method}</td>
                    <td className="px-4 py-3">
                      <Badge variant={PAY_STATUS[p.status].variant}>{PAY_STATUS[p.status].label}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Kartu — mobile */}
          <div className="space-y-3 md:hidden">
            {data.items.map((p) => (
              <Card key={p.id} className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-primary">
                    {p.bookingCode ?? p.bookingId}
                  </span>
                  <Badge variant={PAY_STATUS[p.status].variant}>{PAY_STATUS[p.status].label}</Badge>
                </div>
                <p className="mt-2 text-lg font-bold">{rupiah(p.amount)}</p>
                <div className="mt-1 space-y-0.5 text-xs text-muted">
                  <p>
                    Komisi platform: {rupiah(p.commissionAmount)} ({p.commissionPercent}%)
                  </p>
                  <p>
                    {METHOD_LABEL[p.method] ?? p.method} • {tanggalID(p.createdAt)}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
