"use client";

import { useActionState, useState } from "react";
import { updateTechProfile, type FormState } from "@/lib/actions";
import Button from "@/components/ui/Button";
import { Field, FormError, Input, Textarea } from "@/components/ui/Form";

interface Option {
  id: string;
  name: string;
}

export default function ProfileForm({
  initial,
  areas,
  services,
  initialAreaIds,
  initialServiceIds,
}: {
  initial: {
    bio: string;
    specialties: string[];
    startingPrice: number | null;
    workHours: string;
    emergency: boolean;
  };
  areas: Option[];
  services: Option[];
  initialAreaIds: string[];
  initialServiceIds: string[];
}) {
  const [saved, setSaved] = useState(false);
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    async (prev, formData) => {
      setSaved(false);
      const res = await updateTechProfile(prev, formData);
      if (!res?.error) setSaved(true);
      return res;
    },
    null
  );

  return (
    <form action={formAction} className="space-y-5">
      <FormError error={state?.error} />
      {saved && !state?.error && (
        <p className="rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
          Profil berhasil disimpan.
        </p>
      )}

      <Field label="Bio / deskripsi usaha" hint="Ceritakan keahlian dan pengalaman Anda kepada customer.">
        <Textarea name="bio" defaultValue={initial.bio} placeholder="cth: Melayani instalasi listrik rumah dan toko sejak 2015…" />
      </Field>

      <Field label="Spesialisasi" hint="Pisahkan dengan koma, cth: Instalasi baru, Perbaikan korsleting, Pasang MCB">
        <Input
          type="text"
          name="specialties"
          defaultValue={initial.specialties.join(", ")}
          placeholder="Instalasi baru, Perbaikan korsleting"
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Harga mulai dari" hint="Dalam rupiah, tanpa titik. cth: 100000">
          <Input
            type="number"
            name="startingPrice"
            min={0}
            step={1000}
            defaultValue={initial.startingPrice ?? ""}
            inputMode="numeric"
            placeholder="100000"
          />
        </Field>
        <Field label="Jam kerja" hint="cth: Senin–Sabtu 08.00–17.00">
          <Input
            type="text"
            name="workHours"
            defaultValue={initial.workHours}
            placeholder="Senin–Sabtu 08.00–17.00"
          />
        </Field>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface p-4">
        <input
          type="checkbox"
          name="emergency"
          defaultChecked={initial.emergency}
          className="mt-0.5 size-4 accent-primary"
        />
        <span>
          <span className="block text-sm font-medium">Siap panggilan darurat 24 jam</span>
          <span className="mt-0.5 block text-xs text-muted">
            Anda akan muncul di fitur &quot;Butuh Teknisi Sekarang&quot; saat berstatus AVAILABLE.
          </span>
        </span>
      </label>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Area layanan</legend>
        {areas.length === 0 ? (
          <p className="text-sm text-muted">Daftar area belum dapat dimuat.</p>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {areas.map((area) => (
              <label
                key={area.id}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm has-checked:border-primary/50 has-checked:bg-primary/10"
              >
                <input
                  type="checkbox"
                  name="areaIds"
                  value={area.id}
                  defaultChecked={initialAreaIds.includes(area.id)}
                  className="size-4 accent-primary"
                />
                <span className="min-w-0 truncate">{area.name}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Layanan yang Anda tawarkan</legend>
        {services.length === 0 ? (
          <p className="text-sm text-muted">Daftar layanan belum dapat dimuat.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {services.map((service) => (
              <label
                key={service.id}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm has-checked:border-primary/50 has-checked:bg-primary/10"
              >
                <input
                  type="checkbox"
                  name="serviceIds"
                  value={service.id}
                  defaultChecked={initialServiceIds.includes(service.id)}
                  className="size-4 accent-primary"
                />
                <span className="min-w-0 truncate">{service.name}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Menyimpan…" : "Simpan Profil"}
      </Button>
    </form>
  );
}
