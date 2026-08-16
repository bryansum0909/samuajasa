import { cn, STATUS_META } from "@/lib/format";
import type { BookingStatus } from "@/lib/types";

export default function StatusPill({
  status,
  className,
}: {
  status: BookingStatus;
  className?: string;
}) {
  const meta = STATUS_META[status] ?? STATUS_META.requested;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
        meta.cls,
        className
      )}
    >
      {status === "on_the_way" || status === "working" ? (
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-60" />
          <span className="relative inline-flex size-2 rounded-full bg-current" />
        </span>
      ) : (
        <span className="size-2 rounded-full bg-current" />
      )}
      {meta.label}
    </span>
  );
}
