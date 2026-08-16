import type { TechnicianFull } from "@/lib/types";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Rating from "@/components/ui/Rating";

/** Header profil teknisi: avatar, nama, badge, rating, status, area, jam kerja. */
export default function ProfileHeader({
  technician,
  areas,
}: {
  technician: TechnicianFull;
  areas: { slug: string; name: string }[];
}) {
  const t = technician;
  const joined = new Date(t.joinedAt);
  const joinedYear = isNaN(joined.getTime()) ? null : joined.getFullYear();

  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
      <Avatar name={t.businessName} color={t.avatarColor} size="xl" />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.businessName}</h1>
          {t.verified && <Badge variant="verified">✓ Terverifikasi</Badge>}
          {t.featured && <Badge variant="primary">★ Unggulan</Badge>}
          {t.emergency && <Badge variant="warning">⚡ 24 Jam</Badge>}
        </div>

        {t.ownerName && <p className="mt-1 text-sm text-muted">Dikelola oleh {t.ownerName}</p>}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <Rating value={t.rating} count={t.reviewCount} stars className="text-base" />
          <span
            className={`inline-flex items-center gap-1.5 text-sm font-medium ${
              t.available ? "text-success" : "text-danger"
            }`}
          >
            <span
              aria-hidden
              className={`size-2 rounded-full ${t.available ? "bg-success" : "bg-danger"}`}
            />
            {t.available ? "Tersedia" : "Sibuk"}
          </span>
        </div>

        <p className="mt-2 text-sm text-muted">
          {t.jobsDone} pekerjaan selesai
          {joinedYear !== null && <> · Bergabung {joinedYear}</>}
          {t.experienceYears > 0 && <> · Pengalaman {t.experienceYears} tahun</>}
        </p>

        {areas.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {areas.map((a) => (
              <span
                key={a.slug}
                className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1 text-xs text-ink"
              >
                <span aria-hidden>📍</span>
                {a.name}
              </span>
            ))}
          </div>
        )}

        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          {t.workHours && (
            <span>
              <span aria-hidden>🕑</span> {t.workHours}
            </span>
          )}
          <span>
            <span aria-hidden>⚡</span> Respon ±{t.responseTimeMin} menit
          </span>
        </p>
      </div>
    </header>
  );
}
