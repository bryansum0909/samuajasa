"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { adminPatchCategory, adminPatchService } from "@/lib/actions";
import { cn, priceLabel } from "@/lib/format";
import type { Service } from "@/lib/types";
import Badge from "@/components/ui/Badge";

/** Saklar kecil on/off. */
function Switch({
  on,
  onClick,
  disabled,
  label,
}: {
  on: boolean;
  onClick: () => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full border transition-colors disabled:opacity-50",
        on ? "border-success/50 bg-success/70" : "border-line bg-surface"
      )}
    >
      <span
        className={cn(
          "absolute left-1 top-1 size-4 rounded-full bg-white transition-transform",
          on && "translate-x-5"
        )}
      />
    </button>
  );
}

/** Toggle aktif kategori (dipakai di /admin/layanan bagian Kategori). */
export function CategoryToggle({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      try {
        await adminPatchCategory(id, { active: !active });
        router.refresh();
      } catch {
        alert("Gagal mengubah status kategori. Coba lagi sebentar lagi.");
      }
    });
  }

  return (
    <Switch
      on={active}
      onClick={toggle}
      disabled={isPending}
      label={active ? "Nonaktifkan kategori" : "Aktifkan kategori"}
    />
  );
}

/** Baris layanan: toggle aktif + edit harga inline. */
export default function ServiceRow({ service }: { service: Service }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [price, setPrice] = useState(service.price != null ? String(service.price) : "");

  function toggleActive() {
    startTransition(async () => {
      try {
        await adminPatchService(service.id, { active: !service.active });
        router.refresh();
      } catch {
        alert("Gagal mengubah status layanan. Coba lagi sebentar lagi.");
      }
    });
  }

  function savePrice() {
    const value = price.trim() === "" ? null : Number(price);
    if (value !== null && (!Number.isFinite(value) || value < 0)) {
      alert("Masukkan angka harga yang valid.");
      return;
    }
    startTransition(async () => {
      try {
        await adminPatchService(service.id, { price: value });
        router.refresh();
      } catch {
        alert("Gagal menyimpan harga. Coba lagi sebentar lagi.");
      }
    });
  }

  const priceChanged =
    price.trim() !== (service.price != null ? String(service.price) : "");

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5">
      <div className="min-w-0 flex-1 basis-52">
        <div className="flex flex-wrap items-center gap-2">
          <p className={cn("text-sm font-semibold", !service.active && "text-muted line-through")}>
            {service.name}
          </p>
          {service.emergency && <Badge variant="danger">⚡ Darurat</Badge>}
          {!service.active && <Badge variant="muted">Nonaktif</Badge>}
        </div>
        <p className="mt-0.5 text-xs text-muted">
          {priceLabel(service.priceModel, service.price, service.unit)}
        </p>
      </div>

      {service.priceModel !== "quote" && (
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={`price-${service.id}`}>
            Harga {service.name} (rupiah)
          </label>
          <input
            id={`price-${service.id}`}
            type="number"
            min={0}
            step={1000}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            disabled={isPending}
            placeholder="Harga"
            className="h-9 w-28 rounded-lg border border-line bg-surface px-2.5 text-sm text-ink transition-colors placeholder:text-muted/70 focus:border-primary/60 focus:outline-none"
          />
          <button
            type="button"
            onClick={savePrice}
            disabled={isPending || !priceChanged}
            className="h-9 rounded-lg border border-line bg-card px-3 text-xs font-semibold text-ink transition-colors hover:border-primary/50 hover:text-primary disabled:pointer-events-none disabled:opacity-40"
          >
            {isPending ? "…" : "Simpan"}
          </button>
        </div>
      )}

      <Switch
        on={service.active}
        onClick={toggleActive}
        disabled={isPending}
        label={service.active ? "Nonaktifkan layanan" : "Aktifkan layanan"}
      />
    </div>
  );
}
