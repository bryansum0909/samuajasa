import { rupiah } from "@/lib/format";
import type { JobStatus } from "@/lib/types";

/** Label budget job: "Rp500.000 - Rp1.000.000" | "Mulai Rp500.000" | "Budget nego". */
export function budgetLabel(budgetMin: number | null, budgetMax: number | null): string {
  if (budgetMin && budgetMax) return `${rupiah(budgetMin)} - ${rupiah(budgetMax)}`;
  if (budgetMin) return `Mulai ${rupiah(budgetMin)}`;
  if (budgetMax) return `Maks. ${rupiah(budgetMax)}`;
  return "Budget nego";
}

export const JOB_STATUS_META: Record<
  JobStatus,
  { label: string; variant: "primary" | "verified" | "success" | "danger" }
> = {
  open: { label: "Terbuka", variant: "primary" },
  assigned: { label: "Teknisi Dipilih", variant: "verified" },
  done: { label: "Selesai", variant: "success" },
  cancelled: { label: "Dibatalkan", variant: "danger" },
};
