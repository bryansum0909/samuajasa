"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

export interface GaleriItem {
  src: string;
  caption: string;
  kategori: string;
}

/** Grid galeri + lightbox sederhana untuk menampilkan foto pekerjaan ke calon klien. */
export default function GaleriLightbox({ items }: { items: GaleriItem[] }) {
  const [aktif, setAktif] = useState<number | null>(null);

  const tutup = useCallback(() => setAktif(null), []);
  const geser = useCallback(
    (arah: 1 | -1) => {
      setAktif((i) => (i === null ? null : (i + arah + items.length) % items.length));
    },
    [items.length]
  );

  useEffect(() => {
    if (aktif === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") tutup();
      if (e.key === "ArrowRight") geser(1);
      if (e.key === "ArrowLeft") geser(-1);
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [aktif, tutup, geser]);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((it, i) => (
          <button
            key={it.src}
            onClick={() => setAktif(i)}
            className="group relative aspect-square overflow-hidden rounded-2xl border border-line bg-card text-left focus:outline-none focus:ring-2 focus:ring-primary/60"
            aria-label={`Lihat foto: ${it.caption}`}
          >
            <Image
              src={it.src}
              alt={it.caption}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2.5 pt-8">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-primary">
                {it.kategori}
              </span>
              <span className="block truncate text-xs text-white/90">{it.caption}</span>
            </span>
          </button>
        ))}
      </div>

      {aktif !== null && (
        <div
          className="fixed inset-0 z-[70] flex flex-col bg-black/95 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={tutup}
        >
          <div className="flex items-center justify-between gap-3 pb-3">
            <p className="min-w-0 flex-1 truncate text-sm text-white/90">
              <span className="mr-2 rounded-full bg-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                {items[aktif].kategori}
              </span>
              {items[aktif].caption}
            </p>
            <span className="text-xs text-white/50">
              {aktif + 1}/{items.length}
            </span>
            <button
              onClick={tutup}
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/10"
              aria-label="Tutup"
            >
              ✕
            </button>
          </div>
          <div className="relative min-h-0 flex-1" onClick={(e) => e.stopPropagation()}>
            <Image
              src={items[aktif].src}
              alt={items[aktif].caption}
              fill
              sizes="100vw"
              className="object-contain"
              priority
            />
            <button
              onClick={() => geser(-1)}
              className="absolute left-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/90 sm:left-3"
              aria-label="Sebelumnya"
            >
              ‹
            </button>
            <button
              onClick={() => geser(1)}
              className="absolute right-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/90 sm:right-3"
              aria-label="Berikutnya"
            >
              ›
            </button>
          </div>
        </div>
      )}
    </>
  );
}
