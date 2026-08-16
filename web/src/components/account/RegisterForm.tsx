"use client";

import { useActionState } from "react";
import Link from "next/link";
import { register } from "@/lib/actions";
import Button from "@/components/ui/Button";
import { Field, Input, FormError } from "@/components/ui/Form";

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState(register, null);

  return (
    <div className="rounded-2xl border border-line bg-card p-6 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight">Daftar Akun</h1>
      <p className="mt-1 text-sm text-muted">
        Gratis dan cepat — langsung bisa pesan teknisi terpercaya di Manado.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        <FormError error={state?.error} />
        <Field label="Nama Lengkap" required>
          <Input name="name" required autoComplete="name" placeholder="cth. Andini Rumondor" />
        </Field>
        <Field label="Email" required>
          <Input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="nama@email.com"
          />
        </Field>
        <Field label="No. HP" hint="Nomor aktif untuk dihubungi teknisi.">
          <Input
            type="tel"
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            placeholder="08xxxxxxxxxx"
          />
        </Field>
        <Field label="Password" required hint="Minimal 8 karakter.">
          <Input
            type="password"
            name="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="••••••••"
          />
        </Field>
        <Button type="submit" full size="lg" disabled={pending}>
          {pending ? "Memproses…" : "Daftar Sekarang"}
        </Button>
      </form>

      <div className="mt-6 space-y-1.5 border-t border-line pt-5 text-center text-sm text-muted">
        <p>
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Masuk
          </Link>
        </p>
        <p>
          Ingin jadi penyedia jasa?{" "}
          <Link href="/daftar-teknisi" className="font-semibold text-primary hover:underline">
            Daftar sebagai Teknisi
          </Link>
        </p>
      </div>
    </div>
  );
}
