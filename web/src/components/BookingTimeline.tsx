import type { BookingHistoryItem, BookingStatus } from "@/lib/types";
import { cn, STATUS_META, tanggalID } from "@/lib/format";

/** Timeline progres booking dari riwayat status (real-time dari DB). */
export default function BookingTimeline({
  history,
  status,
}: {
  history: BookingHistoryItem[];
  status: BookingStatus;
}) {
  const items = [...history].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
  return (
    <ol className="relative space-y-5 pl-6">
      <span className="absolute inset-y-1 left-[7px] w-px bg-line" aria-hidden />
      {items.map((h, i) => {
        const last = i === items.length - 1;
        const meta = STATUS_META[h.status] ?? STATUS_META.requested;
        const active = last && status !== "cancelled" && status !== "reviewed";
        return (
          <li key={h.id} className="relative">
            <span
              aria-hidden
              className={cn(
                "absolute -left-6 top-1 flex size-[15px] items-center justify-center rounded-full border-2",
                last
                  ? h.status === "cancelled"
                    ? "border-danger bg-danger/30"
                    : "border-primary bg-primary/30"
                  : "border-success bg-success/20"
              )}
            >
              {active && (
                <span className="size-full animate-ping rounded-full bg-primary/50" />
              )}
            </span>
            <p className={cn("text-sm font-semibold", last ? "" : "text-ink/80")}>
              {meta.label}
            </p>
            {h.note && <p className="mt-0.5 text-sm text-muted">{h.note}</p>}
            <p className="mt-0.5 text-xs text-muted/70">{tanggalID(h.createdAt, true)}</p>
          </li>
        );
      })}
    </ol>
  );
}
