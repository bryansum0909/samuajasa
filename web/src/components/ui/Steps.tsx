import { cn } from "@/lib/format";

/** Indikator langkah wizard booking. */
export default function Steps({
  labels,
  current,
}: {
  labels: string[];
  current: number; // index 0-based
}) {
  return (
    <ol className="flex items-center gap-1.5 sm:gap-2">
      {labels.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex flex-1 flex-col items-center gap-1.5">
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full border text-xs font-bold transition-colors",
                done && "border-primary bg-primary text-[#0b1220]",
                active && "border-primary text-primary",
                !done && !active && "border-line text-muted"
              )}
            >
              {done ? "✓" : i + 1}
            </span>
            <span
              className={cn(
                "hidden text-[11px] leading-tight sm:block",
                active ? "font-semibold text-ink" : "text-muted"
              )}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
