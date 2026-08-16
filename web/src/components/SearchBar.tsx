"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/format";

/** Search bar keyword + lokasi → /cari?q=&area= */
export default function SearchBar({
  areas,
  defaultQ = "",
  defaultArea = "",
  hero = false,
}: {
  areas: { slug: string; name: string }[];
  defaultQ?: string;
  defaultArea?: string;
  hero?: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState(defaultQ);
  const [area, setArea] = useState(defaultArea);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (area) params.set("area", area);
    router.push(`/cari?${params.toString()}`);
  }

  return (
    <form
      onSubmit={submit}
      className={cn(
        "flex w-full flex-col gap-2 rounded-2xl border border-line bg-card p-2 sm:flex-row",
        hero && "shadow-[0_20px_60px_-20px_rgba(250,204,21,0.15)]"
      )}
    >
      <div className="flex flex-1 items-center gap-2 rounded-xl bg-surface px-3.5">
        <span aria-hidden className="text-muted">🔍</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Apa yang Anda butuhkan? cth: perbaikan listrik"
          className={cn(
            "w-full bg-transparent text-ink placeholder:text-muted/70 focus:outline-none",
            hero ? "h-13 text-base" : "h-11 text-sm"
          )}
          aria-label="Kata kunci pencarian"
        />
      </div>
      <div className="flex items-center gap-2 rounded-xl bg-surface px-3.5 sm:w-52">
        <span aria-hidden className="text-muted">📍</span>
        <select
          value={area}
          onChange={(e) => setArea(e.target.value)}
          className={cn(
            "w-full appearance-none bg-transparent text-sm text-ink focus:outline-none",
            hero ? "h-13" : "h-11"
          )}
          aria-label="Lokasi Anda"
        >
          <option value="" className="bg-surface">Lokasi Anda</option>
          {areas.map((a) => (
            <option key={a.slug} value={a.slug} className="bg-surface">
              {a.name}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className={cn(
          "rounded-xl bg-primary px-6 font-semibold text-[#0b1220] transition-all hover:bg-primary-dark active:scale-[0.98]",
          hero ? "h-13 text-base" : "h-11 text-sm"
        )}
      >
        Cari Jasa
      </button>
    </form>
  );
}
