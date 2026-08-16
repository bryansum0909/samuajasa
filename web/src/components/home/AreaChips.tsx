import Link from "next/link";

/** Chip semua area layanan → /cari?area=<slug>. */
export default function AreaChips({ areas }: { areas: { slug: string; name: string }[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {areas.map((a) => (
        <Link
          key={a.slug}
          href={`/cari?area=${encodeURIComponent(a.slug)}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-4 py-2 text-sm text-ink transition-colors hover:border-primary/50 hover:text-primary"
        >
          <span aria-hidden>📍</span> {a.name}
        </Link>
      ))}
    </div>
  );
}
