import type { Metadata } from "next";
import Link from "next/link";
import { apiOrNull } from "@/lib/api";
import type { Job } from "@/lib/types";
import { scheduleLabel, timeAgo } from "@/lib/format";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { budgetLabel } from "@/components/jobs/budget";

export const metadata: Metadata = {
  title: "Permintaan Jasa — Samua Jasa",
  description:
    "Lihat permintaan jasa yang sedang dibuka di Manado. Pasang kebutuhan Anda dan terima penawaran harga langsung dari teknisi terverifikasi.",
};

export default async function JobsPage() {
  const data = await apiOrNull<{ items: Job[] }>("/jobs?status=open");
  const jobs = data?.items ?? [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Permintaan Jasa</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Ceritakan kebutuhan Anda, lalu bandingkan penawaran harga yang masuk dari beberapa
            teknisi sekaligus. Anda yang memilih — tanpa biaya apa pun.
          </p>
        </div>
        <Button href="/jobs/new" size="lg">
          + Pasang Kebutuhan
        </Button>
      </div>

      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-primary/30 bg-primary/10 p-4">
        <span className="text-xl" aria-hidden>
          ⚡
        </span>
        <p className="text-sm text-muted">
          <span className="font-semibold text-ink">Anda teknisi?</span> Kirim penawaran langsung
          dari sini — buka permintaan yang cocok, lalu ajukan harga dan estimasi Anda.
        </p>
      </div>

      {jobs.length === 0 ? (
        <EmptyState
          icon="📋"
          title={data ? "Belum ada permintaan terbuka" : "Data belum dapat dimuat"}
          desc={
            data
              ? "Jadilah yang pertama — pasang kebutuhan Anda dan biarkan teknisi datang menawar."
              : "Server sedang tidak dapat dijangkau. Silakan muat ulang sebentar lagi."
          }
          action={<Button href="/jobs/new">Pasang Kebutuhan</Button>}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {jobs.map((job) => (
            <Link key={job.id} href={`/jobs/${job.id}`} className="block">
              <Card hover className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="primary">{job.categoryName ?? "Jasa"}</Badge>
                  <span className="text-xs text-muted">{timeAgo(job.createdAt)}</span>
                </div>
                <h2 className="mt-2 text-base font-semibold sm:text-lg">{job.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{job.description}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted">
                  <span>📍 {job.areaName ?? "Manado"}</span>
                  <span className="font-semibold text-primary">
                    {budgetLabel(job.budgetMin, job.budgetMax)}
                  </span>
                  <span>🕒 {scheduleLabel(job.scheduleType, job.scheduleDate)}</span>
                  {job.photosCount > 0 && <span>📷 {job.photosCount} foto</span>}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                  <span className="text-sm font-medium text-ink">
                    💬 {job.quotesCount ?? 0} penawaran
                  </span>
                  <span className="text-sm font-medium text-primary">Lihat detail →</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
