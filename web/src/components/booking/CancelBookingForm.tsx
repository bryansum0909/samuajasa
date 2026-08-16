"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cancelBooking } from "@/lib/actions";
import Button from "@/components/ui/Button";
import { FormError, Input } from "@/components/ui/Form";

/** Form kecil pembatalan booking — konfirmasi dulu, lalu panggil server action. */
export default function CancelBookingForm({ bookingId }: { bookingId: string }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function onCancel() {
    if (!confirm("Yakin ingin membatalkan booking ini? Tindakan ini tidak dapat diurungkan.")) {
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await cancelBooking(bookingId, reason.trim() || undefined);
      if (res?.error) {
        setError(res.error);
      } else {
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-2.5">
      <p className="text-sm font-semibold">Perlu membatalkan?</p>
      <Input
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Alasan (opsional)"
        disabled={pending}
      />
      <Button variant="danger" full onClick={onCancel} disabled={pending}>
        {pending ? "Membatalkan…" : "Batalkan Booking"}
      </Button>
      <FormError error={error} />
    </div>
  );
}
