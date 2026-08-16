"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { acceptQuote } from "@/lib/actions";
import Button from "@/components/ui/Button";

/** Tombol pemilik job untuk memilih satu penawaran. */
export default function AcceptQuoteButton({
  quoteId,
  technicianName,
}: {
  quoteId: string;
  technicianName: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleAccept() {
    const ok = window.confirm(
      `Pilih ${technicianName} untuk mengerjakan kebutuhan Anda? Penawaran lain akan otomatis ditolak.`
    );
    if (!ok) return;
    setError(null);
    startTransition(async () => {
      const res = await acceptQuote(quoteId);
      if (res?.error) {
        setError(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div>
      <Button full onClick={handleAccept} disabled={pending}>
        {pending ? "Memproses…" : "Pilih Teknisi Ini"}
      </Button>
      {error && <p className="mt-2 text-xs text-danger">{error}</p>}
    </div>
  );
}
