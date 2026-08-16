import Link from "next/link";
import type { TechCard } from "@/lib/types";
import { rupiah } from "@/lib/format";
import Avatar from "./ui/Avatar";
import Badge from "./ui/Badge";
import Button from "./ui/Button";
import Card from "./ui/Card";
import Rating from "./ui/Rating";

/** Kartu teknisi untuk listing & rekomendasi. */
export default function TechnicianCard({
  tech,
  compact = false,
}: {
  tech: TechCard;
  compact?: boolean;
}) {
  const areaLabel = tech.areas.map((a) => a.name.replace(" (Semua Area)", "")).join(" • ");
  return (
    <Card hover className={compact ? "w-72 shrink-0 p-4" : "p-4 sm:p-5"}>
      <div className="flex items-start gap-3.5">
        <Link href={`/teknisi/${tech.slug}`}>
          <Avatar name={tech.businessName} color={tech.avatarColor} size={compact ? "md" : "lg"} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Link
              href={`/teknisi/${tech.slug}`}
              className="truncate font-bold hover:text-primary"
            >
              {tech.businessName}
            </Link>
            {tech.verified && <Badge variant="verified">✓ Verified</Badge>}
            {tech.featured && !compact && <Badge variant="primary">Unggulan</Badge>}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <Rating value={tech.rating} />
            <span className="text-muted">{tech.jobsDone} pekerjaan</span>
          </div>
          <p className="mt-1 truncate text-xs text-muted">📍 {areaLabel || "Manado"}</p>
        </div>
      </div>

      {!compact && tech.specialties.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tech.specialties.slice(0, 3).map((s) => (
            <span key={s} className="rounded-full bg-card2 px-2.5 py-0.5 text-xs text-muted">
              {s}
            </span>
          ))}
        </div>
      )}

      <div className="mt-3.5 flex items-center justify-between border-t border-line pt-3.5">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-muted">Mulai dari</p>
          <p className="text-sm font-bold text-primary">{rupiah(tech.startingPrice)}</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          {tech.distanceKm !== undefined ? (
            <span className="text-muted">
              {tech.distanceKm.toFixed(1)} km{tech.etaMin ? ` • ETA ${tech.etaMin} mnt` : ""}
            </span>
          ) : tech.available ? (
            <span className="flex items-center gap-1.5 font-medium text-success">
              <span className="size-2 rounded-full bg-success" /> Tersedia
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-muted">
              <span className="size-2 rounded-full bg-muted" /> Sibuk
            </span>
          )}
          {tech.emergency && <Badge variant="warning">24 Jam</Badge>}
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2">
        <Button href={`/teknisi/${tech.slug}`} variant="secondary" size="sm">
          Lihat Profil
        </Button>
        <Button href={`/booking/new?teknisi=${tech.slug}`} variant="primary" size="sm">
          Pesan
        </Button>
      </div>
    </Card>
  );
}
