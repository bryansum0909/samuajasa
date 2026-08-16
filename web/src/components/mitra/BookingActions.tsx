"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { updateBookingStatus } from "@/lib/actions";
import type { BookingStatus } from "@/lib/types";
import Button from "@/components/ui/Button";
import WhatsAppButton from "@/components/WhatsAppButton";

const NEXT: Partial<
  Record<BookingStatus, { to: BookingStatus; label: string; confirmText?: string }>
> = {
  requested: { to: "accepted", label: "Terima" },
  technician_found: { to: "accepted", label: "Terima" },
  accepted: { to: "scheduled", label: "Jadwalkan" },
  scheduled: { to: "on_the_way", label: "Berangkat" },
  on_the_way: { to: "arrived", label: "Tiba" },
  arrived: { to: "working", label: "Mulai Kerja" },
  working: {
    to: "completed",
    label: "Selesai",
    confirmText: "Tandai pekerjaan ini selesai? Pastikan pekerjaan benar-benar sudah rampung.",
  },
};

const CANCELABLE: BookingStatus[] = [
  "requested",
  "technician_found",
  "accepted",
  "scheduled",
  "on_the_way",
  "arrived",
];

export default function BookingActions({
  bookingId,
  status,
  code,
  need,
  customerName,
  customerPhone,
}: {
  bookingId: string;
  status: BookingStatus;
  code: string;
  need: string;
  customerName: string;
  customerPhone: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const next = NEXT[status];
  const canCancel = CANCELABLE.includes(status);

  function advance() {
    if (!next) return;
    if (next.confirmText && !window.confirm(next.confirmText)) return;
    startTransition(async () => {
      const res = await updateBookingStatus(bookingId, next.to);
      if (res?.error) {
        alert(res.error);
        return;
      }
      router.refresh();
    });
  }

  function cancel() {
    if (!window.confirm(`Batalkan booking ${code}?`)) return;
    const reason = window.prompt("Alasan pembatalan (opsional):") ?? "";
    startTransition(async () => {
      const res = await updateBookingStatus(bookingId, "cancelled", reason || undefined);
      if (res?.error) {
        alert(res.error);
        return;
      }
      router.refresh();
    });
  }

  if (!next && !canCancel) {
    return (
      <WhatsAppButton
        number={customerPhone}
        text={`Halo ${customerName}, saya teknisi Samua Jasa untuk booking ${code} (${need}).`}
        size="sm"
      >
        Chat Customer
      </WhatsAppButton>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {next && (
        <Button size="sm" onClick={advance} disabled={isPending}>
          {isPending ? "Memproses…" : next.label}
        </Button>
      )}
      <WhatsAppButton
        number={customerPhone}
        text={`Halo ${customerName}, saya teknisi Samua Jasa untuk booking ${code} (${need}).`}
        size="sm"
      >
        Chat Customer
      </WhatsAppButton>
      {canCancel && (
        <Button size="sm" variant="danger" onClick={cancel} disabled={isPending}>
          Batalkan
        </Button>
      )}
    </div>
  );
}
