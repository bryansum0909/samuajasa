"use client";

import { useState } from "react";
import { findEmergency } from "@/lib/actions";
import type { Area, TechCard } from "@/lib/types";
import { cn, rupiah } from "@/lib/format";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Rating from "@/components/ui/Rating";
import { Field, FormError, Select } from "@/components/ui/Form";

/** Daftar masalah darurat — dipakai juga oleh halaman /darurat untuk hero. */
export const EMERGENCY_NEEDS: { icon: string; label: string }[] = [
  { icon: "🔌", label: "Listrik mati total" },
  { icon: "⚡", label: "Korsleting" },
  { icon: "🔁", label: "MCB turun terus" },
  { icon: "🔥", label: "Kabel terbakar / bau gosong" },
  { icon: "🫠", label: "Stop kontak meleleh" },
  { icon: "💡", label: "Lampu mati sebagian rumah" },
];

type Phase = "idle" | "searching" | "done";

export default function EmergencyFinder({ areas }: { areas: Area[] }) {
  const [areaId, setAreaId] = useState("");
  const [need, setNeed] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [matches, setMatches] = useState<TechCard[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function search() {
    if (!areaId) {
      setError("Pilih kecamatan Anda terlebih dahulu.");
      return;
    }
    if (!need) {
      setError("Pilih masalah yang sedang Anda alami.");
      return;
    }
    setError(null);
    setMatches(null);
    setPhase("searching");
    // Jeda singkat supaya proses pencarian terasa nyata bagi pengguna.
    const delay = new Promise((resolve) => setTimeout(resolve, 1200));
    const [res] = await Promise.all([findEmergency(areaId, need), delay]);
    if ("error" in res) {
      setError(res.error);
      setPhase("idle");
      return;
    }
    setMatches(res.matches);
    setPhase("done");
  }

  return (
    <Card className="p-4 sm:p-6">
      <div className="space-y-4">
        <Field label="Di kecamatan mana Anda berada?" required>
          <Select value={areaId} onChange={(e) => setAreaId(e.target.value)}>
            <option value="">Pilih kecamatan…</option>
            {areas
              .filter((a) => a.active)
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
          </Select>
        </Field>

        <div>
          <p className="mb-1.5 block text-sm font-medium">
            Apa masalahnya? <span className="text-danger">*</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {EMERGENCY_NEEDS.map((n) => (
              <button
                key={n.label}
                type="button"
                onClick={() => setNeed(n.label)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  need === n.label
                    ? "border-danger bg-danger text-white"
                    : "border-line bg-surface text-ink hover:border-danger/50"
                )}
              >
                {n.icon} {n.label}
              </button>
            ))}
          </div>
        </div>

        <FormError error={error} />

        <Button
          size="lg"
          full
          onClick={search}
          disabled={phase === "searching"}
          className="!bg-danger !text-white !shadow-[0_4px_20px_-6px_rgba(239,68,68,0.5)] hover:!bg-danger/90"
        >
          {phase === "searching" ? "Mencari…" : "🚨 Panggil Teknisi Sekarang"}
        </Button>
      </div>

      {/* Animasi mencari */}
      {phase === "searching" && (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface px-6 py-10 text-center">
          <span className="relative flex size-16 items-center justify-center">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-danger/30" />
            <span className="relative flex size-16 items-center justify-center rounded-full bg-danger/15 text-3xl">
              ⚡
            </span>
          </span>
          <p className="animate-pulse text-sm font-semibold">
            Mencari teknisi terdekat…
          </p>
          <p className="text-xs text-muted">
            Mencocokkan teknisi darurat yang tersedia di area Anda.
          </p>
        </div>
      )}

      {/* Hasil pencarian */}
      {phase === "done" && matches && (
        <div className="mt-6">
          {matches.length > 0 ? (
            <>
              <p className="mb-3 text-sm font-semibold text-success">
                ✓ {matches.length} teknisi siap berangkat sekarang
              </p>
              <div className="space-y-3">
                {matches.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center"
                  >
                    <Avatar name={t.businessName} color={t.avatarColor} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-sm font-semibold">{t.businessName}</p>
                        {t.verified && <Badge variant="verified">✓ Terverifikasi</Badge>}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
                        <Rating value={t.rating} count={t.reviewCount} className="!text-xs" />
                        {t.distanceKm !== undefined && (
                          <span>~{t.distanceKm.toFixed(1)} km</span>
                        )}
                        {t.etaMin !== undefined && (
                          <span className="font-semibold text-success">
                            ETA ±{t.etaMin} menit
                          </span>
                        )}
                        {t.startingPrice != null && (
                          <span className="font-medium text-primary">
                            Mulai {rupiah(t.startingPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                    <Button
                      href={`/booking/new?teknisi=${t.slug}&need=${encodeURIComponent(need)}&darurat=1`}
                      className="shrink-0"
                    >
                      Terima Teknisi
                    </Button>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted">
                Pilih teknisi, lalu lengkapi data kontak singkat agar teknisi bisa langsung
                menghubungi Anda.
              </p>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-surface px-5 py-8 text-center">
              <p className="text-sm font-semibold">
                Belum ada teknisi darurat yang tersedia di area ini.
              </p>
              <p className="mt-1 text-xs text-muted">
                Buat booking biasa — kami akan carikan teknisi tercepat untuk Anda.
              </p>
              <div className="mt-4">
                <Button href={`/booking/new?need=${encodeURIComponent(need)}&darurat=1`}>
                  Buat Booking Darurat
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
