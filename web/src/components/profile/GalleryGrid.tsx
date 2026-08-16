import type { GalleryItem } from "@/lib/types";

/** Galeri pekerjaan — kartu warna (data demo tanpa foto asli) + label. */
export default function GalleryGrid({ items }: { items: GalleryItem[] }) {
  if (items.length === 0) return null;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {items.map((g) => (
        <div
          key={g.id}
          className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line"
          style={{ backgroundColor: g.color ?? "#1E2B4A" }}
        >
          <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1220]/90 via-[#0B1220]/45 to-transparent px-3 pb-2.5 pt-10 text-xs font-medium text-ink">
            {g.label ?? "Dokumentasi pekerjaan"}
          </span>
        </div>
      ))}
    </div>
  );
}
