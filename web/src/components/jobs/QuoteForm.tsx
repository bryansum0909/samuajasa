"use client";

import { useActionState } from "react";
import { submitQuote, type FormState } from "@/lib/actions";
import Button from "@/components/ui/Button";
import { Field, FormError, Input, Textarea } from "@/components/ui/Form";

/** Form penawaran teknisi pada detail job. */
export default function QuoteForm({ jobId }: { jobId: string }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    submitQuote.bind(null, jobId),
    null
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <FormError error={state?.error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Harga penawaran (Rp)" required>
          <Input
            name="price"
            type="number"
            min={1000}
            step={10000}
            placeholder="750000"
            required
          />
        </Field>
        <Field label="Estimasi pengerjaan" required>
          <Input name="durationEstimate" placeholder="mis. 1 hari" required />
        </Field>
      </div>
      <Field label="Pesan untuk pelanggan" hint="Jelaskan cakupan pekerjaan dan apa saja yang termasuk dalam harga.">
        <Textarea
          name="message"
          placeholder="Contoh: Harga sudah termasuk material standar dan garansi 30 hari…"
        />
      </Field>
      <Button type="submit" size="lg" full disabled={pending}>
        {pending ? "Mengirim…" : "Kirim Penawaran"}
      </Button>
    </form>
  );
}
