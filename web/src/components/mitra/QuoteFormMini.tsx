"use client";

import { useActionState } from "react";
import { submitQuote, type FormState } from "@/lib/actions";
import Button from "@/components/ui/Button";
import { Field, FormError, Input, Textarea } from "@/components/ui/Form";

/** Form penawaran ringkas di kartu job (dashboard mitra). */
export default function QuoteFormMini({ jobId }: { jobId: string }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    submitQuote.bind(null, jobId),
    null
  );

  return (
    <form action={formAction} className="space-y-3">
      <FormError error={state?.error} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Harga penawaran" required>
          <Input
            type="number"
            name="price"
            min={1000}
            step={1000}
            required
            placeholder="cth: 150000"
            inputMode="numeric"
          />
        </Field>
        <Field label="Estimasi pengerjaan">
          <Input type="text" name="durationEstimate" placeholder="cth: 1–2 jam" />
        </Field>
      </div>
      <Field label="Pesan singkat">
        <Textarea
          name="message"
          className="min-h-20"
          placeholder="Jelaskan singkat apa yang termasuk dalam harga Anda…"
        />
      </Field>
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Mengirim…" : "Kirim Penawaran"}
      </Button>
    </form>
  );
}
