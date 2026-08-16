import type { Metadata } from "next";
import Link from "next/link";
import { apiOrNull } from "@/lib/api";
import { rupiah, tanggalID, timeAgo } from "@/lib/format";
import type { Booking, Plan, Review, TechnicianStatus } from "@/lib/types";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Rating from "@/components/ui/Rating";
import StatusPill from "@/components/ui/StatusPill";
import ReviewCard from "@/components/ReviewCard";
import TechnicianAdminActions from "@/components/admin/TechnicianAdminActions";

export const metadata: Metadata = {
  title: "Detail Teknisi",
  description:
    "Detail teknisi Samua Jasa untuk admin: profil, dokumen verifikasi, riwayat booking, dan ulasan.",
};

interface TechDetail {
  id: string;
  slug: string;
  businessName: string;
  ownerName: string | null;
  email: string | null;
  phone: string | null;
  avatarColor: string;
  bio: string;
  whatsapp: string;
  workHours: string | null;
  specialties: string[];
  startingPrice: number | null;
  rating: number;
  reviewCount: number;
  jobsDone: number;
  responseTimeMin: number;
  status: TechnicianStatus;
  verified: boolean;
  featured: boolean;
  plan: Plan;
  emergency: boolean;
  available: boolean;
  experienceYears: number;
  joinedAt: string;
}

interface VerificationDoc {
  id: string;
  docType: string;
  status: string;
  note: string | null;
  createdAt: string;
}

interface TechDetailResponse {
  technician: TechDetail;
  documents: VerificationDoc[];
  bookings: (Booking & { serviceName?: string | null })[];
  reviews: Review[];
  services: { id: string; slug: string; name: string; customPrice: number | null }[];
  areas: { id: string; slug: string; name: string }[];
}

const STATUS_BADGE: Record<
  TechnicianStatus,
  { variant: "warning" | "verified" | "danger"; label: string }
> = {
  pending: { variant: "warning", label: "Pending" },
  verified: { variant: "verified", label: "Verified" },
  suspended: { variant: "danger", label: "Suspended" },
};

const DOC_TYPE_LABEL: Record<string, string> = {
  ktp: "KTP",
  selfie: "Selfie dengan KTP",
  certificate: "Sertifikat Keahlian",
  other: "Dokumen Lain",
};

const DOC_STATUS_BADGE: Record<string, { variant: "warning" | "success" | "danger"; label: string }> = {
  pending: { variant: "warning", label: "Menunggu" },
  approved: { variant: "success", label: "Disetujui" },
  rejected: { variant: "danger", label: "Ditolak" },
};

export default async function AdminTeknisiDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await apiOrNull<TechDetailResponse>(
    `/admin/technicians/${encodeURIComponent(id)}`
  );

  if (!data) {
    return (
      <EmptyState
        icon="🧰"
        title="Teknisi tidak ditemukan"
        desc="Data teknisi tidak dapat dimuat. Teknisi mungkin sudah dihapus, atau server API belum merespons."
        action={
          <Button href="/admin/teknisi" variant="secondary" size="sm">
            ← Kembali ke daftar teknisi
          </Button>
        }
      />
    );
  }

  const { technician: t, documents, bookings, reviews, services, areas } = data;
  const sb = STATUS_BADGE[t.status] ?? STATUS_BADGE.pending;

  return (
    <>
      <div className="mb-4">
        <Link href="/admin/teknisi" className="text-sm text-muted transition-colors hover:text-primary">
          ← Kembali ke daftar teknisi
        </Link>
      </div>

      {/* Profil utama */}
      <Card className="p-5">
        <div className="flex flex-wrap items-start gap-4">
          <Avatar name={t.businessName} color={t.avatarColor} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold sm:text-xl">{t.businessName}</h1>
              <Badge variant={sb.variant}>{sb.label}</Badge>
              <Badge variant={t.plan === "premium" ? "primary" : t.plan === "pro" ? "verified" : "muted"} className="capitalize">
                {t.plan}
              </Badge>
              {t.featured && <Badge variant="primary">★ Featured</Badge>}
              {t.emergency && <Badge variant="danger">Darurat 24 Jam</Badge>}
              {!t.available && <Badge variant="muted">Sedang Tidak Tersedia</Badge>}
            </div>
            <p className="mt-1 text-sm text-muted">
              Pemilik: {t.ownerName ?? "—"} · Bergabung {tanggalID(t.joinedAt)}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <Rating value={t.rating} count={t.reviewCount} />
              <span>{t.jobsDone} pekerjaan selesai</span>
              <span>{t.experienceYears} tahun pengalaman</span>
            </div>
          </div>
          <Button href={`/teknisi/${t.slug}`} variant="secondary" size="sm" className="shrink-0">
            Lihat Profil Publik
          </Button>
        </div>

        {t.bio && <p className="mt-4 text-sm leading-relaxed text-ink/90">{t.bio}</p>}

        <div className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs text-muted">Email</p>
            <p className="truncate font-medium">{t.email ?? "—"}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Telepon</p>
            <p className="font-medium">{t.phone ?? "—"}</p>
          </div>
          <div>
            <p className="text-xs text-muted">WhatsApp</p>
            <p className="font-medium">{t.whatsapp || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Jam Kerja</p>
            <p className="font-medium">{t.workHours || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Harga Mulai</p>
            <p className="font-medium">{t.startingPrice != null ? rupiah(t.startingPrice) : "—"}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Respons Rata-rata</p>
            <p className="font-medium">± {t.responseTimeMin} menit</p>
          </div>
        </div>

        {t.specialties.length > 0 && (
          <div className="mt-4">
            <p className="mb-1.5 text-xs text-muted">Keahlian</p>
            <div className="flex flex-wrap gap-1.5">
              {t.specialties.map((s) => (
                <span key={s} className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 text-xs text-muted">Area Layanan ({areas.length})</p>
            <div className="flex flex-wrap gap-1.5">
              {areas.length === 0 ? (
                <span className="text-xs text-muted">Belum ada area.</span>
              ) : (
                areas.map((a) => (
                  <span key={a.id} className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs">
                    📍 {a.name}
                  </span>
                ))
              )}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs text-muted">Layanan ({services.length})</p>
            <div className="flex flex-wrap gap-1.5">
              {services.length === 0 ? (
                <span className="text-xs text-muted">Belum ada layanan.</span>
              ) : (
                services.map((s) => (
                  <span key={s.id} className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs">
                    {s.name}
                    {s.customPrice != null && (
                      <span className="text-muted"> · {rupiah(s.customPrice)}</span>
                    )}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </Card>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {/* Aksi + dokumen — tampil duluan di mobile */}
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="mb-3 text-base font-bold">Aksi Admin</h2>
            <TechnicianAdminActions
              technicianId={t.id}
              status={t.status}
              featured={t.featured}
              plan={t.plan}
            />
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 text-base font-bold">Dokumen Verifikasi</h2>
            {documents.length === 0 ? (
              <p className="py-3 text-center text-sm text-muted">Belum ada dokumen diunggah.</p>
            ) : (
              <ul className="divide-y divide-line">
                {documents.map((d) => {
                  const ds = DOC_STATUS_BADGE[d.status] ?? DOC_STATUS_BADGE.pending;
                  return (
                    <li key={d.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium">
                          📄 {DOC_TYPE_LABEL[d.docType] ?? d.docType}
                        </p>
                        <Badge variant={ds.variant}>{ds.label}</Badge>
                      </div>
                      {d.note && <p className="mt-1 text-xs text-muted">{d.note}</p>}
                      <p className="mt-0.5 text-xs text-muted/70">Diunggah {tanggalID(d.createdAt)}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        {/* Booking terakhir + ulasan */}
        <div className="space-y-4 lg:col-span-2">
          <Card className="p-5">
            <h2 className="mb-3 text-base font-bold">Booking Terakhir</h2>
            {bookings.length === 0 ? (
              <p className="py-3 text-center text-sm text-muted">Belum ada booking untuk teknisi ini.</p>
            ) : (
              <ul className="divide-y divide-line">
                {bookings.map((b) => (
                  <li key={b.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-3 first:pt-0 last:pb-0">
                    <Link
                      href={`/booking/${b.id}`}
                      className="font-mono text-sm font-bold text-primary hover:underline"
                    >
                      {b.code}
                    </Link>
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {b.serviceName ?? b.need}
                    </span>
                    <span className="text-xs text-muted">{timeAgo(b.createdAt)}</span>
                    <span className="text-sm font-semibold">
                      {b.finalPrice != null || b.priceEstimate != null
                        ? rupiah(b.finalPrice ?? b.priceEstimate)
                        : "—"}
                    </span>
                    <StatusPill status={b.status} />
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <div>
            <h2 className="mb-3 text-base font-bold">Ulasan ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <p className="py-3 text-center text-sm text-muted">Belum ada ulasan.</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((r) => (
                  <ReviewCard key={r.id} review={r} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
