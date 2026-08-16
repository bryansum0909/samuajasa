"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { adminDeleteReview } from "@/lib/actions";
import { timeAgo } from "@/lib/format";
import type { Review } from "@/lib/types";
import Card from "@/components/ui/Card";
import Rating from "@/components/ui/Rating";

/** Baris ulasan untuk moderasi admin — dengan tombol hapus. */
export default function ReviewAdminRow({
  review,
}: {
  review: Review & { bookingCode?: string | null };
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function hapus() {
    if (
      !window.confirm(
        `Hapus ulasan dari ${review.customerName}? Rating teknisi akan dihitung ulang. Tindakan ini tidak dapat dibatalkan.`
      )
    ) {
      return;
    }
    startTransition(async () => {
      try {
        await adminDeleteReview(review.id);
        router.refresh();
      } catch {
        alert("Gagal menghapus ulasan. Coba lagi sebentar lagi.");
      }
    });
  }

  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <p className="text-sm font-bold">{review.technicianName ?? "Teknisi"}</p>
        <span className="text-xs text-muted">
          oleh {review.customerName} · {timeAgo(review.createdAt)}
        </span>
        {review.bookingCode && (
          <span className="font-mono text-xs text-muted">{review.bookingCode}</span>
        )}
        <div className="ml-auto flex items-center gap-3">
          <Rating value={review.rating} stars />
          <button
            type="button"
            onClick={hapus}
            disabled={isPending}
            className="h-8 rounded-lg border border-danger/30 bg-danger/10 px-3 text-xs font-semibold text-danger transition-colors hover:bg-danger/20 disabled:pointer-events-none disabled:opacity-50"
          >
            {isPending ? "Menghapus…" : "Hapus"}
          </button>
        </div>
      </div>
      {review.comment && (
        <p className="mt-2 text-sm leading-relaxed text-ink/90">{review.comment}</p>
      )}
      {review.serviceName && (
        <p className="mt-2 inline-block rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs text-muted">
          {review.serviceName}
        </p>
      )}
    </Card>
  );
}
