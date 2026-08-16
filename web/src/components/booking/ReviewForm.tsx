"use client";

import { useActionState, useState } from "react";
import { submitReview, type FormState } from "@/lib/actions";
import { cn } from "@/lib/format";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Field, FormError, Textarea } from "@/components/ui/Form";

const RATING_LABELS = ["", "Buruk", "Kurang", "Cukup", "Bagus", "Luar biasa!"];

const CATEGORIES = [
  { key: "punctuality", label: "Ketepatan waktu" },
  { key: "quality", label: "Kualitas pekerjaan" },
  { key: "priceFairness", label: "Harga" },
  { key: "attitude", label: "Sikap teknisi" },
] as const;

type CategoryKey = (typeof CATEGORIES)[number]["key"];

export default function ReviewForm({ bookingId }: { bookingId: string }) {
  const action = submitReview.bind(null, bookingId);
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, null);

  const [rating, setRating] = useState(0);
  const [cats, setCats] = useState<Record<CategoryKey, number>>({
    punctuality: 0,
    quality: 0,
    priceFairness: 0,
    attitude: 0,
  });

  // Bintang utama: kategori otomatis mengikuti (masih bisa diubah satu per satu).
  function pickRating(v: number) {
    setRating(v);
    setCats({ punctuality: v, quality: v, priceFairness: v, attitude: v });
  }

  return (
    <Card className="p-4 sm:p-6">
      <form action={formAction} className="space-y-6">
        <input type="hidden" name="rating" value={rating} />
        {CATEGORIES.map((c) => (
          <input key={c.key} type="hidden" name={c.key} value={cats[c.key]} />
        ))}

        {/* Bintang utama besar */}
        <div className="text-center">
          <p className="mb-2 text-sm font-semibold">Rating keseluruhan</p>
          <div className="flex items-center justify-center gap-1.5">
            {[1, 2, 3, 4, 5].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => pickRating(v)}
                aria-label={`${v} bintang`}
                className={cn(
                  "text-4xl transition-transform active:scale-90 sm:text-5xl",
                  v <= rating ? "text-primary" : "text-line hover:text-primary/40"
                )}
              >
                ★
              </button>
            ))}
          </div>
          <p className="mt-1.5 h-5 text-sm font-medium text-primary">
            {RATING_LABELS[rating]}
          </p>
        </div>

        {/* Rating per kategori */}
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <p className="mb-3 text-sm font-semibold">Penilaian detail</p>
          <div className="space-y-3">
            {CATEGORIES.map((c) => (
              <div
                key={c.key}
                className="flex flex-wrap items-center justify-between gap-2"
              >
                <span className="text-sm text-muted">{c.label}</span>
                <span className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setCats((prev) => ({ ...prev, [c.key]: v }))}
                      aria-label={`${c.label}: ${v} bintang`}
                      className={cn(
                        "text-xl transition-colors",
                        v <= cats[c.key] ? "text-primary" : "text-line hover:text-primary/40"
                      )}
                    >
                      ★
                    </button>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </div>

        <Field
          label="Ceritakan pengalaman Anda"
          hint="Opsional — ulasan Anda membantu pelanggan lain memilih teknisi."
        >
          <Textarea
            name="comment"
            placeholder="Contoh: Teknisi datang tepat waktu, kerjanya rapi, dan harganya sesuai kesepakatan…"
          />
        </Field>

        <FormError error={state?.error} />

        <Button type="submit" size="lg" full disabled={pending || rating === 0}>
          {pending ? "Mengirim ulasan…" : "Kirim Ulasan"}
        </Button>
      </form>
    </Card>
  );
}
