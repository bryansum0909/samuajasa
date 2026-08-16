import type { Metadata } from "next";
import Link from "next/link";
import { apiOrNull } from "@/lib/api";
import type { Meta, Service } from "@/lib/types";
import { priceLabel } from "@/lib/format";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import CategoryGrid from "@/components/CategoryGrid";

export const metadata: Metadata = {
  title: "Semua Kategori Jasa",
  description:
    "Jelajahi semua kategori jasa Samua Jasa di Manado — mulai dari jasa instalasi listrik hingga berbagai kebutuhan rumah dan bisnis Anda. Tinggal pesan, teknisi datang.",
};

export default async function ServicesIndexPage() {
  const [meta, listrik] = await Promise.all([
    apiOrNull<Meta>("/meta"),
    apiOrNull<{ items: Service[] }>("/services?category=listrik"),
  ]);
  const services = listrik?.items ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Semua Kategori Jasa</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
        Pilih kategori sesuai kebutuhan Anda. Torang mulai dari jasa listrik — kategori lain segera
        menyusul di Manado.
      </p>

      <div className="mt-8">
        {meta && meta.categories.length > 0 ? (
          <CategoryGrid categories={meta.categories} />
        ) : (
          <EmptyState
            icon="🗂️"
            title="Kategori belum dapat dimuat"
            desc="Terjadi kendala saat memuat daftar kategori. Silakan muat ulang halaman beberapa saat lagi."
          />
        )}
      </div>

      <section className="mt-12">
        <SectionHeading
          title="Jasa Listrik populer"
          sub="Layanan listrik yang paling sering dipesan di Manado."
          action={
            <Button href="/services/listrik" variant="secondary" size="sm">
              Lihat Teknisi →
            </Button>
          }
        />
        {services.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <Link
                key={s.id}
                href={`/cari?q=${encodeURIComponent(s.name)}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 transition-colors hover:border-primary/40"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{s.name}</p>
                  <p className="mt-0.5 text-xs font-medium text-primary">
                    {priceLabel(s.priceModel, s.price, s.unit)}
                  </p>
                </div>
                <span aria-hidden className="text-muted">
                  →
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="⚡"
            title="Layanan listrik belum tersedia"
            desc="Daftar layanan sedang disiapkan. Anda tetap bisa memasang kebutuhan dan menunggu penawaran teknisi."
            action={
              <Button href="/jobs/new" variant="primary" size="md">
                Pasang Kebutuhan
              </Button>
            }
          />
        )}
      </section>
    </div>
  );
}
