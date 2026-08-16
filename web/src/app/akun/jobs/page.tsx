import type { Metadata } from "next";
import Link from "next/link";
import { apiOrNull } from "@/lib/api";
import type { Job, JobStatus } from "@/lib/types";
import { rupiah, timeAgo } from "@/lib/format";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Kebutuhan Saya",
  description:
    "Daftar kebutuhan jasa yang Anda pasang di Samua Jasa beserta penawaran dari teknisi.",
};

const JOB_STATUS: Record<JobStatus, { label: string; variant: "success" | "primary" | "muted" | "danger" }> = {
  open: { label: "Terbuka", variant: "success" },
  assigned: { label: "Teknisi Dipilih", variant: "primary" },
  done: { label: "Selesai", variant: "muted" },
  cancelled: { label: "Dibatalkan", variant: "danger" },
};

function budgetLabel(job: Job): string {
  if (job.budgetMin && job.budgetMax) return `${rupiah(job.budgetMin)} – ${rupiah(job.budgetMax)}`;
  if (job.budgetMax) return `s.d. ${rupiah(job.budgetMax)}`;
  if (job.budgetMin) return `mulai ${rupiah(job.budgetMin)}`;
  return "Budget fleksibel";
}

export default async function AkunJobsPage() {
  const res = await apiOrNull<{ items: Job[] }>("/me/jobs");
  const jobs = res?.items ?? [];

  return (
    <div>
      <SectionHeading
        title="Kebutuhan Saya"
        sub="Pasang kebutuhan, biarkan teknisi datang menawar."
        action={
          <Button href="/jobs/new" size="sm">
            + Pasang Kebutuhan
          </Button>
        }
      />

      {res === null ? (
        <EmptyState
          icon="📡"
          title="Data belum dapat dimuat"
          desc="Kami tidak dapat terhubung ke server. Coba muat ulang halaman sebentar lagi."
        />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon="📢"
          title="Belum ada kebutuhan terpasang"
          desc="Ceritakan kebutuhan Anda, lalu bandingkan penawaran harga dari beberapa teknisi."
          action={<Button href="/jobs/new">Pasang Kebutuhan</Button>}
        />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => {
            const st = JOB_STATUS[job.status] ?? JOB_STATUS.open;
            const quotes = job.quotesCount ?? 0;
            return (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="block rounded-2xl border border-line bg-card p-4 transition-colors hover:border-primary/40 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{job.title}</p>
                  <Badge variant={st.variant}>{st.label}</Badge>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{job.description}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-3 text-xs text-muted">
                  <span className="font-semibold text-primary">
                    💬 {quotes} penawaran{quotes > 0 ? " masuk" : ""}
                  </span>
                  <span>💰 {budgetLabel(job)}</span>
                  {job.areaName && <span>📍 {job.areaName}</span>}
                  <span>🕐 {timeAgo(job.createdAt)}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
