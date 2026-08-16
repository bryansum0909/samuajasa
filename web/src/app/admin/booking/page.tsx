import type { Metadata } from "next";
import Link from "next/link";
import { apiOrNull } from "@/lib/api";
import { rupiah, scheduleLabel, STATUS_META, timeAgo } from "@/lib/format";
import type { Booking, BookingStatus } from "@/lib/types";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { Input, Select } from "@/components/ui/Form";
import SectionHeading from "@/components/ui/SectionHeading";
import StatusPill from "@/components/ui/StatusPill";

export const metadata: Metadata = {
  title: "Kelola Booking",
  description:
    "Pantau semua booking Samua Jasa: filter berdasarkan status dan cari berdasarkan kode, nama, atau telepon.",
};

export default async function AdminBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const status =
    sp.status && sp.status in STATUS_META ? (sp.status as BookingStatus) : "";
  const q = (sp.q ?? "").trim();

  const query = new URLSearchParams();
  if (status) query.set("status", status);
  if (q) query.set("q", q);
  const qs = query.toString();

  const data = await apiOrNull<{ items: Booking[]; total: number }>(
    `/admin/bookings${qs ? `?${qs}` : ""}`
  );
  const items = data?.items ?? [];

  return (
    <>
      <SectionHeading
        title="Kelola Booking"
        sub={`Semua booking di platform${data ? ` — ${data.total} ditampilkan` : ""}.`}
      />

      {/* Filter status + pencarian (GET form) */}
      <form action="/admin/booking" className="mb-5 flex flex-col gap-3 sm:flex-row">
        <Select name="status" defaultValue={status} className="sm:w-56">
          <option value="">Semua Status</option>
          {(Object.keys(STATUS_META) as BookingStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_META[s].label}
            </option>
          ))}
        </Select>
        <Input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Cari kode SJ-xxxx, nama, atau telepon…"
          className="flex-1"
        />
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      {data === null ? (
        <EmptyState
          icon="📡"
          title="Data booking tidak dapat dimuat"
          desc="Server API belum merespons. Muat ulang halaman ini sebentar lagi."
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon="📋"
          title="Tidak ada booking"
          desc={
            status || q
              ? "Tidak ada booking yang cocok dengan filter ini. Coba ubah status atau kata kunci."
              : "Belum ada booking yang masuk."
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((b) => (
            <Card key={b.id} className="p-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <Link
                  href={`/booking/${b.id}`}
                  className="font-mono text-sm font-bold text-primary hover:underline"
                >
                  {b.code}
                </Link>
                <StatusPill status={b.status} />
                {b.emergency && (
                  <span className="rounded-full border border-danger/30 bg-danger/15 px-2.5 py-0.5 text-xs font-medium text-danger">
                    ⚡ Darurat
                  </span>
                )}
                <span className="ml-auto text-xs text-muted">{timeAgo(b.createdAt)}</span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3 lg:grid-cols-6">
                <div className="min-w-0">
                  <p className="text-xs text-muted">Customer</p>
                  <p className="truncate font-medium">{b.customerName}</p>
                  <p className="truncate text-xs text-muted">{b.customerPhone}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted">Teknisi</p>
                  <p className="truncate font-medium">{b.technicianName ?? "Belum ditugaskan"}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted">Layanan</p>
                  <p className="truncate font-medium">{b.serviceName ?? b.need}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted">Area</p>
                  <p className="truncate font-medium">{b.areaName ?? "—"}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted">Jadwal</p>
                  <p className="truncate font-medium">
                    {scheduleLabel(b.scheduleType, b.scheduleDate, b.scheduleTime)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted">Harga</p>
                  <p className="truncate font-semibold">
                    {b.finalPrice != null || b.priceEstimate != null
                      ? rupiah(b.finalPrice ?? b.priceEstimate)
                      : "—"}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
