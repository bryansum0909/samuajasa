import type { Review } from "@/lib/types";
import Card from "@/components/ui/Card";

const CATEGORIES = [
  { key: "punctuality", label: "Ketepatan Waktu" },
  { key: "quality", label: "Kualitas Pekerjaan" },
  { key: "priceFairness", label: "Kewajaran Harga" },
  { key: "attitude", label: "Sikap & Komunikasi" },
] as const;

type CategoryKey = (typeof CATEGORIES)[number]["key"];

/** Ringkasan skor rata-rata per kategori ulasan sebagai bar kecil. */
export default function ReviewSummary({ reviews }: { reviews: Review[] }) {
  const rows: { label: string; avg: number }[] = [];
  for (const { key, label } of CATEGORIES) {
    const values = reviews
      .map((r) => r[key as CategoryKey])
      .filter((v): v is number => typeof v === "number" && v > 0);
    if (values.length === 0) continue;
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    rows.push({ label, avg });
  }

  if (rows.length === 0) return null;

  return (
    <Card className="p-4 sm:p-5">
      <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {rows.map(({ label, avg }) => (
          <div key={label}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-muted">{label}</span>
              <span className="font-semibold">{avg.toFixed(1)}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.min(100, (avg / 5) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
