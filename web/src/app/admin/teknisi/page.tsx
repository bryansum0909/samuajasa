import type { Metadata } from "next";
import Link from "next/link";
import { apiOrNull } from "@/lib/api";
import { cn } from "@/lib/format";
import type { TechCard, TechnicianStatus } from "@/lib/types";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Rating from "@/components/ui/Rating";
import SectionHeading from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Kelola Teknisi",
  description: "Kelola teknisi Samua Jasa: verifikasi pendaftar baru, atur status, featured, dan plan.",
};

type TechRow = TechCard & { status: TechnicianStatus };

const TABS: { key: "" | TechnicianStatus; label: string }[] = [
  { key: "", label: "Semua" },
  { key: "pending", label: "Pending" },
  { key: "verified", label: "Verified" },
  { key: "suspended", label: "Suspended" },
];

const STATUS_BADGE: Record<
  TechnicianStatus,
  { variant: "warning" | "verified" | "danger"; label: string }
> = {
  pending: { variant: "warning", label: "Pending" },
  verified: { variant: "verified", label: "Verified" },
  suspended: { variant: "danger", label: "Suspended" },
};

const PLAN_BADGE: Record<string, "muted" | "verified" | "primary"> = {
  free: "muted",
  pro: "verified",
  premium: "primary",
};

export default async function AdminTeknisiPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const status = (["pending", "verified", "suspended"] as const).includes(
    sp.status as TechnicianStatus
  )
    ? (sp.status as TechnicianStatus)
    : "";

  const data = await apiOrNull<{ items: TechRow[] }>(
    `/admin/technicians${status ? `?status=${status}` : ""}`
  );
  const items = data?.items ?? [];

  return (
    <>
      <SectionHeading
        title="Kelola Teknisi"
        sub="Verifikasi pendaftar baru dan kelola status mitra teknisi."
      />

      {/* Tab filter status */}
      <div className="mb-5 flex gap-2 overflow-x-auto scroll-thin">
        {TABS.map((t) => {
          const active = t.key === status;
          return (
            <Link
              key={t.key}
              href={`/admin/teknisi${t.key ? `?status=${t.key}` : ""}`}
              className={cn(
                "whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "border-primary/50 bg-primary/15 text-primary"
                  : "border-line bg-card text-muted hover:text-ink"
              )}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      {data === null ? (
        <EmptyState
          icon="📡"
          title="Data teknisi tidak dapat dimuat"
          desc="Server API belum merespons. Muat ulang halaman ini sebentar lagi."
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon="🧰"
          title="Tidak ada teknisi"
          desc={status ? `Tidak ada teknisi dengan status ${status}.` : "Belum ada teknisi terdaftar."}
        />
      ) : (
        <div className="space-y-3">
          {items.map((t) => {
            const sb = STATUS_BADGE[t.status] ?? STATUS_BADGE.pending;
            return (
              <Card
                key={t.id}
                className={cn(
                  "p-4",
                  t.status === "pending" && "border-primary/40 bg-primary/5"
                )}
              >
                <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
                  <Avatar name={t.businessName} color={t.avatarColor} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-bold">{t.businessName}</p>
                      <Badge variant={sb.variant}>{sb.label}</Badge>
                      <Badge variant={PLAN_BADGE[t.plan] ?? "muted"} className="capitalize">
                        {t.plan}
                      </Badge>
                      {t.featured && <Badge variant="primary">★ Featured</Badge>}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {t.ownerName ?? "—"}
                      {t.areas.length > 0 && ` · ${t.areas.map((a) => a.name).join(", ")}`}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                      <Rating value={t.rating} count={t.reviewCount} />
                      <span>{t.jobsDone} pekerjaan</span>
                    </div>
                  </div>
                  <Button
                    href={`/admin/teknisi/${t.id}`}
                    variant="secondary"
                    size="sm"
                    className="shrink-0"
                  >
                    Detail
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
