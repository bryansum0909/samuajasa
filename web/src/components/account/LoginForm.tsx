"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login, loginDemo } from "@/lib/actions";
import type { Role } from "@/lib/types";
import Button from "@/components/ui/Button";
import { Field, Input, FormError } from "@/components/ui/Form";

const DEMO_ACCOUNTS: { role: Role; label: string; desc: string }[] = [
  {
    role: "customer",
    label: "👤 Demo Customer",
    desc: "Coba pesan jasa, pantau booking, dan beri ulasan.",
  },
  {
    role: "technician",
    label: "🔧 Demo Teknisi",
    desc: "Kelola order masuk, kirim penawaran, dan lihat pendapatan.",
  },
  {
    role: "admin",
    label: "🛠️ Demo Admin",
    desc: "Pantau statistik platform dan verifikasi mitra teknisi.",
  },
];

export default function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(login, null);

  return (
    <div className="rounded-2xl border border-line bg-card p-6 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight">Masuk</h1>
      <p className="mt-1 text-sm text-muted">
        Selamat datang kembali di Samua Jasa. Butuh jasa? Tinggal pesan.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        <FormError error={state?.error} />
        <input type="hidden" name="next" value={next ?? ""} />
        <Field label="Email" required>
          <Input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="nama@email.com"
          />
        </Field>
        <Field label="Password" required>
          <Input
            type="password"
            name="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
          />
        </Field>
        <Button type="submit" full size="lg" disabled={pending}>
          {pending ? "Memproses…" : "Masuk"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" aria-hidden />
        <span className="text-xs text-muted">atau coba akun demo</span>
        <span className="h-px flex-1 bg-line" aria-hidden />
      </div>

      <div className="space-y-3">
        {DEMO_ACCOUNTS.map((d) => (
          <form key={d.role} action={loginDemo.bind(null, d.role)}>
            <Button type="submit" variant="secondary" full>
              {d.label}
            </Button>
            <p className="mt-1 text-center text-xs text-muted">{d.desc}</p>
          </form>
        ))}
      </div>

      <div className="mt-6 space-y-1.5 border-t border-line pt-5 text-center text-sm text-muted">
        <p>
          Belum punya akun?{" "}
          <Link href="/daftar" className="font-semibold text-primary hover:underline">
            Daftar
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
