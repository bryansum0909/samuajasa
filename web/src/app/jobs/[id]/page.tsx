import type { Metadata } from "next";
import Link from "next/link";
import { apiOrNull } from "@/lib/api";
import { getSession } from "@/lib/session";
import type { Job, Quote, TechCard, TechOverview } from "@/lib/types";
import { cn, rupiah, scheduleLabel, timeAgo } from "@/lib/format";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Rating from "@/components/ui/Rating";
import QuoteForm from "@/components/jobs/QuoteForm";
import AcceptQuoteButton from "@/components/jobs/AcceptQuoteButton";
import { budgetLabel, JOB_STATUS_META } from "@/components/jobs/budget";

export const metadata: Metadata = {
  title: "Detail Permintaan Jasa — Samua Jasa",
  description:
    "Lihat detail permintaan jasa dan penawaran harga dari teknisi di Manado. Bandingkan lalu pilih teknisi yang paling cocok.",
};

type QuoteWithTech = Quote & { technician: TechCard };

export default async function JobDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ baru?: string }>;
}) {
  const { id } = await params;
  const { baru } = await searchParams;

  const [data, session] = await Promise.all([
    apiOrNull<{ job: Job; quotes: QuoteWithTech[] }>(`/jobs/${id}`),
    getSession(),
  ]);

  if (!data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <EmptyState
          icon="🔍"
          title="Permintaan tidak ditemukan"
          desc="Permintaan ini mungkin sudah ditutup, atau server sedang tidak dapat dijangkau."
          action={<Button href="/jobs">Kembali ke Permintaan Jasa</Button>}
        />
      </div>
    );
  }

  const { job } = data;
  const quotes = [...data.quotes].sort(
    (a, b) => (a.status === "accepted" ? 0 : 1) - (b.status === "accepted" ? 0 : 1)
  );
  const statusMeta = JOB_STATUS_META[job.status];

  const isOwner = !!session && session.role === "customer" && session.uid === job.customerId;
  const canAccept = isOwner && job.status === "open";

  // Teknisi: cari penawaran miliknya (id teknisi ≠ uid user → ambil dari profil).
  let myQuote: QuoteWithTech | null = null;
  const isTechnician = session?.role === "technician";
  if (isTechnician) {
    const overview = await apiOrNull<TechOverview>("/tech/overview");
    if (overview) {
      myQuote = quotes.find((q) => q.technicianId === overview.profile.id) ?? null;
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/jobs" className="text-sm text-muted hover:text-primary">
        ← Semua permintaan
      </Link>

      {baru && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-success/30 bg-success/10 p-4">
          <span className="text-xl" aria-hidden>
            ✅
          </span>
          <p className="text-sm text-muted">
            <span className="font-semibold text-success">Permintaan Anda sudah tayang!</span>{" "}
            Teknisi yang cocok akan mengirim penawaran harga. Pantau halaman ini secara berkala.
          </p>
        </div>
      )}

      {/* Kartu job */}
      <Card className="mt-4 p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary">{job.categoryName ?? "Jasa"}</Badge>
          <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
          <span className="text-xs text-muted">{timeAgo(job.createdAt)}</span>
        </div>
        <h1 className="mt-3 text-xl font-bold tracking-tight sm:text-2xl">{job.title}</h1>
        {job.description && <p className="mt-2 text-sm leading-relaxed text-muted">{job.description}</p>}

        <dl className="mt-5 grid gap-x-6 gap-y-3 border-t border-line pt-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted">Budget</dt>
            <dd className="mt-0.5 font-semibold text-primary">
              {budgetLabel(job.budgetMin, job.budgetMax)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Jadwal</dt>
            <dd className="mt-0.5 font-medium">🕒 {scheduleLabel(job.scheduleType, job.scheduleDate)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Lokasi</dt>
            <dd className="mt-0.5 font-medium">
              📍 {job.areaName ?? "Manado"}
              {job.address && <span className="text-muted"> — {job.address}</span>}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Pemesan</dt>
            <dd className="mt-0.5 font-medium">{job.customerName}</dd>
          </div>
          {job.photosCount > 0 && (
            <div>
              <dt className="text-xs text-muted">Foto</dt>
              <dd className="mt-0.5 font-medium">📷 {job.photosCount} foto (dikirim via WhatsApp)</dd>
            </div>
          )}
        </dl>
      </Card>

      {/* Penawaran */}
      <section className="mt-8">
        <h2 className="mb-4 text-lg font-bold tracking-tight sm:text-xl">
          Penawaran ({quotes.length})
        </h2>

        {quotes.length === 0 ? (
          <EmptyState
            icon="💬"
            title="Belum ada penawaran"
            desc="Teknisi yang cocok akan segera melihat permintaan ini dan mengirim penawaran harga."
          />
        ) : (
          <div className="flex flex-col gap-4">
            {quotes.map((q) => {
              const t = q.technician;
              return (
                <Card
                  key={q.id}
                  className={cn("p-5", q.status === "accepted" && "border-success/40")}
                >
                  <div className="flex items-start gap-3">
                    <Avatar name={t.businessName} color={t.avatarColor} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/teknisi/${t.slug}`}
                          className="font-semibold hover:text-primary"
                        >
                          {t.businessName}
                        </Link>
                        {t.verified && <Badge variant="verified">✓ Terverifikasi</Badge>}
                        {q.status === "accepted" && <Badge variant="success">Terpilih</Badge>}
                      </div>
                      <Rating value={t.rating} count={t.reviewCount} className="mt-0.5" />
                      {q.message && <p className="mt-2 text-sm text-muted">{q.message}</p>}
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-lg font-bold text-primary">{rupiah(q.price)}</p>
                      {q.durationEstimate && (
                        <p className="text-xs text-muted">Estimasi {q.durationEstimate}</p>
                      )}
                    </div>
                  </div>
                  {canAccept && q.status === "pending" && (
                    <div className="mt-4 border-t border-line pt-4">
                      <AcceptQuoteButton quoteId={q.id} technicianName={t.businessName} />
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Aksi sesuai peran */}
      {isTechnician ? (
        <section className="mt-8">
          {myQuote ? (
            <Card className="border-primary/30 p-5 sm:p-6">
              <h2 className="text-base font-bold">Penawaran Anda</h2>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="text-lg font-bold text-primary">{rupiah(myQuote.price)}</span>
                {myQuote.durationEstimate && (
                  <span className="text-sm text-muted">Estimasi {myQuote.durationEstimate}</span>
                )}
                {myQuote.status === "accepted" ? (
                  <Badge variant="success">Terpilih</Badge>
                ) : myQuote.status === "rejected" ? (
                  <Badge variant="danger">Tidak terpilih</Badge>
                ) : (
                  <Badge variant="primary">Menunggu keputusan</Badge>
                )}
              </div>
              {myQuote.message && <p className="mt-2 text-sm text-muted">{myQuote.message}</p>}
            </Card>
          ) : job.status === "open" ? (
            <Card className="p-5 sm:p-7">
              <h2 className="text-base font-bold sm:text-lg">Kirim Penawaran Anda</h2>
              <p className="mb-4 mt-1 text-sm text-muted">
                Ajukan harga dan estimasi pengerjaan. Pelanggan akan membandingkan penawaran yang
                masuk.
              </p>
              <QuoteForm jobId={job.id} />
            </Card>
          ) : (
            <p className="text-center text-sm text-muted">
              Permintaan ini sudah ditutup untuk penawaran baru.
            </p>
          )}
        </section>
      ) : !session ? (
        <Card className="mt-8 p-5 text-center sm:p-7">
          <p className="text-sm text-muted">
            Anda teknisi dan ingin mengerjakan permintaan ini?
          </p>
          <div className="mt-4">
            <Button href={`/login?next=/jobs/${job.id}`} size="lg">
              Masuk sebagai teknisi untuk mengirim penawaran
            </Button>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
