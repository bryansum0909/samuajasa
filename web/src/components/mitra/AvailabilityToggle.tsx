"use client";

import { useOptimistic, useTransition } from "react";
import { toggleAvailability } from "@/lib/actions";
import { cn } from "@/lib/format";

/** Switch besar AVAILABLE/BUSY dengan optimistic UI. */
export default function AvailabilityToggle({ available }: { available: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(available);
  const [isPending, startTransition] = useTransition();

  function onToggle() {
    startTransition(async () => {
      const next = !optimistic;
      setOptimistic(next);
      try {
        await toggleAvailability(next);
      } catch {
        alert("Gagal mengubah status ketersediaan. Coba lagi sebentar lagi.");
      }
    });
  }

  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-card p-4 sm:p-5">
      <div className="min-w-0">
        <p className="text-sm font-semibold">Status Ketersediaan</p>
        <p className="mt-0.5 text-xs text-muted">
          {optimistic
            ? "Anda sedang menerima order baru dari customer."
            : "Anda sedang sibuk — order baru tidak masuk ke Anda."}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span
          className={cn(
            "text-xs font-bold tracking-wide",
            optimistic ? "text-success" : "text-muted"
          )}
        >
          {optimistic ? "AVAILABLE" : "BUSY"}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={optimistic}
          aria-label="Ubah status ketersediaan"
          onClick={onToggle}
          disabled={isPending}
          className={cn(
            "relative h-10 w-19 rounded-full border transition-colors duration-200 disabled:opacity-60",
            optimistic
              ? "border-success/40 bg-success"
              : "border-line bg-card2"
          )}
        >
          <span
            className={cn(
              "absolute top-1 left-1 flex size-8 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-[#0b1220] shadow transition-transform duration-200",
              optimistic && "translate-x-9"
            )}
            aria-hidden
          >
            {optimistic ? "ON" : "OFF"}
          </span>
        </button>
      </div>
    </div>
  );
}
