import type { Metadata } from "next";
import { apiOrNull } from "@/lib/api";
import { rupiah, scheduleLabel, timeAgo } from "@/lib/format";
import type { Job, Quote, QuoteStatus } from "@/lib/types";
import QuoteFormMini from "@/components/mitra/QuoteFormMini";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Job Tersedia — Mitra",
  description:
    "Daftar permintaan pekerjaan terbuka di area dan kategori Anda. Kirim penawaran harga dan menangkan job dari customer Samua Jasa.",
};

type TechJob = Job & { myQuote?: Quote | null };

const QUOTE_STATUS_LABEL: Record<QuoteStatus, string> = {
  pending: "menunggu",
  accepted: "diterima",
  rejected: "ditolak",
};

function budgetLabel(job: Job): string {
  if (job.budgetMin && job.budgetMax) return `${rupiah(job.budgetMin)} – ${rupiah(job.budgetMax)}`;
  if (job.budgetMax) return `Hingga ${rupiah(job.budgetMax)}`;
  if (job.budgetMin) return `Mulai ${rupiah(job.budgetMin)}`;
  return "Budget fleksibel";
}

export default async function MitraJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ tawar?: string }>;
}) {
  const { tawar } = await searchParams;
  const data = await apiOrNull<{ items: TechJob[] }>("/tech/jobs");

  return (
    <div className="space-y-6">
      {tawar && (
        <div className="rounded-2xl border border-success/30 bg-success/10 p-4 sm:p-5">
          <p className="text-sm font-semibold text-success">Penawaran terkirim! ✅</p>
          <p className="mt-1 text-sm text-ink/90">
            Customer akan melihat penawaran Anda. Bila diterima, Anda mendapat notifikasi dan job
            masuk ke daftar booking Anda.
          </p>
        </div>
      )}

      <SectionHeading
        title="Job Tersedia"
        sub="Permintaan terbuka yang cocok dengan kategori dan area layanan Anda."
      />

      {!data ? (
        <EmptyState
          icon="🔎"
          title="Data job belum dapat dimuat"
          desc="Kami tidak dapat mengambil daftar job saat ini. Muat ulang halaman sebentar lagi."
        />
      ) : data.items.length === 0 ? (
        <EmptyState
          icon="🔎"
          title="Belum ada job tersedia"
          desc="Job baru dari customer di area layanan Anda akan muncul di sini. Cek lagi nanti."
        />
      ) : (
        <div className="space-y-4">
          {data.items.map((job) => (
            <Card key={job.id} className="p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-base font-semibold">{job.title}</h3>
                <span className="text-xs text-muted">{timeAgo(job.createdAt)}</span>
              </div>

              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                {job.areaName && <span>📍 {job.areaName}</span>}
                <span className="font-medium text-primary">💰 {budgetLabel(job)}</span>
                <span>🗓️ {scheduleLabel(job.scheduleType, job.scheduleDate)}</span>
                {typeof job.quotesCount === "number" && (
                  <span>{job.quotesCount} penawaran masuk</span>
                )}
              </div>

              {job.description && (
                <p className="mt-3 text-sm leading-relaxed text-ink/90">{job.description}</p>
              )}

              <div className="mt-4 border-t border-line pt-4">
                {job.myQuote ? (
                  <p className="rounded-xl bg-card2 px-4 py-3 text-sm">
                    Penawaran Anda:{" "}
                    <span className="font-semibold text-primary">{rupiah(job.myQuote.price)}</span>{" "}
                    <span className="text-muted">
                      ({QUOTE_STATUS_LABEL[job.myQuote.status] ?? job.myQuote.status})
                    </span>
                  </p>
                ) : job.status === "open" ? (
                  <QuoteFormMini jobId={job.id} />
                ) : (
                  <p className="text-sm text-muted">Job ini sudah tidak menerima penawaran.</p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
