"use client";

import { useActionState, useState } from "react";
import { createJob, type FormState } from "@/lib/actions";
import type { Area, Category, ScheduleType } from "@/lib/types";
import Button from "@/components/ui/Button";
import { Field, FormError, Input, Select, Textarea } from "@/components/ui/Form";

export default function JobForm({
  categories,
  areas,
  defaultName,
}: {
  categories: Category[];
  areas: Area[];
  defaultName?: string;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(createJob, null);
  const [scheduleType, setScheduleType] = useState<ScheduleType>("asap");
  const [photosCount, setPhotosCount] = useState(0);

  const defaultCategoryId =
    categories.find((c) => c.slug === "listrik")?.id ?? categories[0]?.id ?? "";

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <FormError error={state?.error} />

      <Field label="Nama Anda" required>
        <Input
          name="customerName"
          defaultValue={defaultName}
          placeholder="Nama lengkap"
          required
          autoComplete="name"
        />
      </Field>

      <Field label="Judul kebutuhan" required hint="Singkat dan jelas agar teknisi cepat paham.">
        <Input
          name="title"
          placeholder="Contoh: Pasang instalasi listrik rumah baru 2 lantai"
          required
        />
      </Field>

      <Field label="Kategori" required>
        <Select name="categoryId" defaultValue={defaultCategoryId} required>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        label="Deskripsi kebutuhan"
        hint="Jelaskan detail pekerjaan, kondisi saat ini, dan hasil yang Anda harapkan."
      >
        <Textarea
          name="description"
          placeholder="Contoh: Rumah 2 lantai luas 120 m², butuh instalasi baru sekitar 15 titik lampu dan 10 stop kontak…"
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Kecamatan" required>
          <Select name="areaId" defaultValue="" required>
            <option value="" disabled>
              Pilih kecamatan
            </option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Alamat / patokan" hint="Opsional — membantu teknisi memperkirakan jarak.">
          <Input name="address" placeholder="Contoh: dekat kampus Unsrat, Bahu" />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Budget minimal (Rp)" hint="Opsional — kosongkan bila ingin nego.">
          <Input name="budgetMin" type="number" min={0} step={10000} placeholder="500000" />
        </Field>
        <Field label="Budget maksimal (Rp)" hint="Opsional.">
          <Input name="budgetMax" type="number" min={0} step={10000} placeholder="1000000" />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Kapan dikerjakan?" required>
          <Select
            name="scheduleType"
            value={scheduleType}
            onChange={(e) => setScheduleType(e.target.value as ScheduleType)}
          >
            <option value="asap">Secepatnya</option>
            <option value="today">Hari ini</option>
            <option value="tomorrow">Besok</option>
            <option value="date">Pilih tanggal</option>
          </Select>
        </Field>
        {scheduleType === "date" && (
          <Field label="Tanggal" required>
            <Input name="scheduleDate" type="date" required />
          </Field>
        )}
      </div>

      <Field
        label="Foto kondisi (opsional)"
        hint="Foto tidak diunggah di sini — tim kami akan meminta fotonya via WhatsApp setelah permintaan tayang."
      >
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setPhotosCount(e.target.files?.length ?? 0)}
          className="block w-full cursor-pointer text-sm text-muted file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-primary/15 file:px-3.5 file:py-2 file:text-sm file:font-medium file:text-primary"
        />
      </Field>
      <input type="hidden" name="photosCount" value={photosCount} />
      {photosCount > 0 && (
        <p className="-mt-3 text-xs text-muted">
          {photosCount} foto dipilih — akan dicatat pada permintaan Anda.
        </p>
      )}

      <Button type="submit" size="lg" full disabled={pending}>
        {pending ? "Memproses…" : "Pasang Permintaan"}
      </Button>
      <p className="text-center text-xs text-muted">
        Gratis. Teknisi yang cocok akan mengirim penawaran harga — Anda bebas memilih.
      </p>
    </form>
  );
}
