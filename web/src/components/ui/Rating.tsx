import { cn } from "@/lib/format";

/** Tampilan rating bintang. `stars` menampilkan 5 bintang, default ringkas (★ 4.9). */
export default function Rating({
  value,
  count,
  stars = false,
  className,
}: {
  value: number;
  count?: number;
  stars?: boolean;
  className?: string;
}) {
  const v = Number(value) || 0;
  if (stars) {
    const rounded = Math.round(v);
    return (
      <span className={cn("inline-flex items-center gap-1.5", className)}>
        <span aria-hidden className="tracking-tight text-sm">
          {[1, 2, 3, 4, 5].map((i) => (
            <span key={i} className={i <= rounded ? "text-primary" : "text-line"}>
              ★
            </span>
          ))}
        </span>
        <span className="text-sm font-semibold">{v > 0 ? v.toFixed(1) : "Baru"}</span>
        {count !== undefined && count > 0 && (
          <span className="text-xs text-muted">({count} ulasan)</span>
        )}
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm", className)}>
      <span className="text-primary" aria-hidden>★</span>
      <span className="font-semibold">{v > 0 ? v.toFixed(1) : "Baru"}</span>
      {count !== undefined && count > 0 && <span className="text-muted">({count})</span>}
    </span>
  );
}
