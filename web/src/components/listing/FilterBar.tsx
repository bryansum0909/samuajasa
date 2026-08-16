"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cn, rupiah } from "@/lib/format";

export interface FilterValues {
  area: string;
  sort: string;
  verified: boolean;
  emergency: boolean;
  available: boolean;
  maxPrice: string;
}

const SORT_OPTIONS = [
  { value: "rating", label: "Rating tertinggi" },
  { value: "price", label: "Harga terendah" },
  { value: "jobs", label: "Pekerjaan terbanyak" },
];

const MAX_PRICE_OPTIONS = [100000, 150000, 250000, 500000];

const selectCls =
  "h-10 shrink-0 appearance-none rounded-xl border border-line bg-card px-3 pr-7 text-sm text-ink " +
  "focus:outline-none focus:border-primary/60 transition-colors";

/**
 * Bar filter listing teknisi. Nilai awal dari props (server membaca searchParams),
 * setiap perubahan mendorong URL baru sambil mempertahankan filter lain.
 */
export default function FilterBar({
  basePath,
  areas,
  initial,
}: {
  basePath: string;
  areas: { slug: string; name: string }[];
  initial: Partial<FilterValues>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [values, setValues] = useState<FilterValues>({
    area: initial.area ?? "",
    sort: initial.sort ?? "",
    verified: initial.verified ?? false,
    emergency: initial.emergency ?? false,
    available: initial.available ?? false,
    maxPrice: initial.maxPrice ?? "",
  });

  function apply(patch: Partial<FilterValues>) {
    const next = { ...values, ...patch };
    setValues(next);
    const params = new URLSearchParams();
    if (next.area) params.set("area", next.area);
    if (next.sort) params.set("sort", next.sort);
    if (next.verified) params.set("verified", "1");
    if (next.emergency) params.set("emergency", "1");
    if (next.available) params.set("available", "1");
    if (next.maxPrice) params.set("maxPrice", next.maxPrice);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
    });
  }

  const pillCls = (active: boolean) =>
    cn(
      "h-10 shrink-0 rounded-xl border px-3.5 text-sm font-medium transition-colors",
      active
        ? "border-primary bg-primary text-[#0b1220]"
        : "border-line bg-card text-muted hover:border-primary/40 hover:text-ink"
    );

  return (
    <div
      className={cn(
        "flex items-center gap-2 overflow-x-auto pb-1 transition-opacity",
        isPending && "opacity-60"
      )}
      role="group"
      aria-label="Filter teknisi"
    >
      <select
        value={values.area}
        onChange={(e) => apply({ area: e.target.value })}
        className={selectCls}
        aria-label="Filter area"
      >
        <option value="" className="bg-surface">Semua Area</option>
        {areas.map((a) => (
          <option key={a.slug} value={a.slug} className="bg-surface">
            {a.name}
          </option>
        ))}
      </select>

      <select
        value={values.sort}
        onChange={(e) => apply({ sort: e.target.value })}
        className={selectCls}
        aria-label="Urutkan hasil"
      >
        <option value="" className="bg-surface">Urutkan</option>
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value} className="bg-surface">
            {o.label}
          </option>
        ))}
      </select>

      <button
        type="button"
        aria-pressed={values.verified}
        onClick={() => apply({ verified: !values.verified })}
        className={pillCls(values.verified)}
      >
        ✓ Verified
      </button>
      <button
        type="button"
        aria-pressed={values.emergency}
        onClick={() => apply({ emergency: !values.emergency })}
        className={pillCls(values.emergency)}
      >
        ⚡ Darurat 24 Jam
      </button>
      <button
        type="button"
        aria-pressed={values.available}
        onClick={() => apply({ available: !values.available })}
        className={pillCls(values.available)}
      >
        ● Tersedia
      </button>

      <select
        value={values.maxPrice}
        onChange={(e) => apply({ maxPrice: e.target.value })}
        className={selectCls}
        aria-label="Harga maksimum"
      >
        <option value="" className="bg-surface">Harga maks</option>
        {MAX_PRICE_OPTIONS.map((p) => (
          <option key={p} value={String(p)} className="bg-surface">
            Maks {rupiah(p)}
          </option>
        ))}
      </select>
    </div>
  );
}
