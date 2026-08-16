import type { Metadata } from "next";
import { apiOrNull } from "@/lib/api";
import type { Meta, Service } from "@/lib/types";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import ServiceRow, { CategoryToggle } from "@/components/admin/ServiceRow";

export const metadata: Metadata = {
  title: "Kelola Layanan",
  description:
    "Kelola kategori dan layanan Samua Jasa: aktifkan/nonaktifkan kategori serta atur harga layanan listrik.",
};

export default async function AdminLayananPage() {
  const [meta, servicesRes] = await Promise.all([
    apiOrNull<Meta>("/meta"),
    apiOrNull<{ items: Service[] }>("/services?category=listrik"),
  ]);
  const categories = meta?.categories ?? [];
  const services = servicesRes?.items ?? [];

  if (meta === null && servicesRes === null) {
    return (
      <>
        <SectionHeading
          title="Kelola Layanan"
          sub="Kategori dan daftar layanan platform."
        />
        <EmptyState
          icon="📡"
          title="Data layanan tidak dapat dimuat"
          desc="Server API belum merespons. Muat ulang halaman ini sebentar lagi."
        />
      </>
    );
  }

  return (
    <>
      <SectionHeading
        title="Kelola Layanan"
        sub="Aktifkan/nonaktifkan kategori dan atur harga layanan."
      />

      {/* Kategori */}
      <Card className="p-5">
        <h2 className="text-base font-bold">Kategori</h2>
        <p className="mt-0.5 text-sm text-muted">
          Kategori nonaktif tidak tampil di homepage dan pencarian.
        </p>
        {categories.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">Belum ada kategori.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-3.5">
                <span className="text-xl" aria-hidden>
                  {c.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold">{c.name}</p>
                    {!c.active && <Badge variant="muted">Nonaktif</Badge>}
                  </div>
                  <p className="truncate text-xs text-muted">{c.description}</p>
                </div>
                <CategoryToggle id={c.id} active={c.active} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Layanan listrik */}
      <Card className="mt-6 p-5">
        <h2 className="text-base font-bold">Layanan Listrik</h2>
        <p className="mt-0.5 text-sm text-muted">
          Ubah harga langsung pada kolom harga lalu tekan Simpan. Layanan yang
          dinonaktifkan tidak tampil di daftar publik.
        </p>
        {services.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">
            Tidak ada layanan aktif pada kategori listrik.
          </p>
        ) : (
          <div className="mt-2 divide-y divide-line">
            {services.map((s) => (
              <ServiceRow key={s.id} service={s} />
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
