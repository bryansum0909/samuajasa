"use client";

import { useActionState } from "react";
import { registerTechnician } from "@/lib/actions";
import type { Area, Service } from "@/lib/types";
import Button from "@/components/ui/Button";
import { Field, Input, Textarea, FormError } from "@/components/ui/Form";

function CheckboxGrid({
  name,
  items,
  emptyText,
}: {
  name: string;
  items: { id: string; name: string }[];
  emptyText: string;
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-line bg-surface px-3 py-2.5 text-xs text-muted">
        {emptyText}
      </p>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {items.map((item) => (
        <label
          key={item.id}
          className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm transition-colors hover:border-primary/40 has-[:checked]:border-primary/60 has-[:checked]:text-primary"
        >
          <input
            type="checkbox"
            name={name}
            value={item.id}
            className="size-4 shrink-0 accent-primary"
          />
          <span className="truncate">{item.name}</span>
        </label>
      ))}
    </div>
  );
}

export default function TechnicianRegisterForm({
  areas,
  services,
}: {
  areas: Area[];
  services: Service[];
}) {
  const [state, formAction, pending] = useActionState(registerTechnician, null);

  return (
    <form action={formAction} className="space-y-4">
      <FormError error={state?.error} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama Lengkap" required>
          <Input name="name" required autoComplete="name" placeholder="cth. Ronny Mantiri" />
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
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="No. HP" required>
          <Input type="tel" name="phone" required inputMode="tel" placeholder="08xxxxxxxxxx" />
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
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama Usaha" required>
          <Input name="businessName" required placeholder="cth. Mantiri Listrik Jaya" />
        </Field>
        <Field label="WhatsApp" required hint="Customer akan menghubungi lewat nomor ini.">
          <Input type="tel" name="whatsapp" required inputMode="tel" placeholder="628xxxxxxxxxx" />
        </Field>
      </div>

      <Field label="Bio Singkat" hint="Ceritakan pengalaman dan keunggulan jasa Anda.">
        <Textarea
          name="bio"
          placeholder="cth. Melayani instalasi & perbaikan listrik rumah maupun toko, rapi dan bergaransi."
        />
      </Field>

      <Field label="Spesialisasi" hint="Pisahkan dengan koma.">
        <Input name="specialties" placeholder="cth. Instalasi baru, Perbaikan korsleting, Panel listrik" />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Harga Mulai (Rp)" hint="Tarif terendah layanan Anda.">
          <Input type="number" name="startingPrice" min={0} step={1000} placeholder="cth. 75000" />
        </Field>
        <Field label="Pengalaman (tahun)">
          <Input type="number" name="experienceYears" min={0} max={60} placeholder="cth. 5" />
        </Field>
      </div>

      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium">
          Area Layanan <span className="text-danger">*</span>
        </legend>
        <CheckboxGrid
          name="areaIds"
          items={areas}
          emptyText="Daftar area belum dapat dimuat. Muat ulang halaman untuk mencoba lagi."
        />
      </fieldset>

      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium">Layanan yang Dikuasai</legend>
        <CheckboxGrid
          name="serviceIds"
          items={services}
          emptyText="Daftar layanan belum dapat dimuat. Muat ulang halaman untuk mencoba lagi."
        />
      </fieldset>

      <Button type="submit" full size="lg" disabled={pending}>
        {pending ? "Memproses…" : "Daftar sebagai Teknisi"}
      </Button>
      <p className="text-center text-xs text-muted">
        Dengan mendaftar, Anda menyetujui proses verifikasi oleh admin Samua Jasa.
      </p>
    </form>
  );
}
