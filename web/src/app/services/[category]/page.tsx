import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { apiOrNull } from "@/lib/api";
import type { Meta, Service, TechCard } from "@/lib/types";
import { priceLabel } from "@/lib/format";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import TechnicianCard from "@/components/TechnicianCard";
import FilterBar from "@/components/listing/FilterBar";

type Params = Promise<{ category: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(v: string | string[] | undefined): string {
  return Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
}

function judulKategori(slug: string, name?: string): { h1: string; sub: string } {
  if (slug === "listrik") {
    return {
      h1: "Jasa Instalasi Listrik Manado",
      sub: "Temukan teknisi listrik untuk rumah, kos, toko, kantor, dan properti Anda.",
    };
  }
  return {
    h1: `Jasa ${name ?? slug} Manado`,
    sub: `Temukan penyedia jasa ${(name ?? slug).toLowerCase()} terpercaya di Manado.`,
  };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category } = await params;
  if (category === "listrik") {
    return {
      title: "Jasa Instalasi Listrik Manado — Teknisi Terverifikasi",
      description:
        "Cari teknisi listrik terpercaya di Manado untuk instalasi, perbaikan, dan pemasangan listrik rumah, kos, toko, dan kantor. Harga transparan, teknisi terverifikasi.",
    };
  }
  return {
    title: `Jasa ${category} Manado`,
    description: `Temukan penyedia jasa ${category} terpercaya di Manado bersama Samua Jasa. Butuh jasa? Tinggal pesan.`,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { category } = await params;
  if (category === "electrician") redirect("/services/listrik");

  const sp = await searchParams;
  const filters = {
    area: first(sp.area),
    sort: first(sp.sort),
    verified: first(sp.verified) === "1",
    emergency: first(sp.emergency) === "1",
    available: first(sp.available) === "1",
    maxPrice: first(sp.maxPrice),
  };

  const meta = await apiOrNull<Meta>("/meta");
  if (!meta) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <EmptyState
          icon="📡"
          title="Data belum dapat dimuat"
          desc="Terjadi kendala saat menghubungi server. Silakan muat ulang halaman beberapa saat lagi."
        />
      </div>
    );
  }

  const cat = meta.categories.find((c) => c.slug === category);
  if (!cat) notFound();

  if (!cat.active) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <EmptyState
          icon={cat.icon || "🛠️"}
          title={`Kategori ${cat.name} segera hadir di Manado`}
          desc="Torang sedang menyiapkan penyedia jasa terbaik untuk kategori ini. Punya keahlian di bidang ini? Daftar jadi mitra teknisi sekarang."
          action={
            <Button href="/daftar-teknisi" variant="primary" size="md">
              Daftar Jadi Teknisi
            </Button>
          }
        />
      </div>
    );
  }

  // Query teknisi sesuai filter
  const qs = new URLSearchParams({ category });
  if (filters.area) qs.set("area", filters.area);
  if (filters.sort) qs.set("sort", filters.sort);
  if (filters.verified) qs.set("verified", "1");
  if (filters.emergency) qs.set("emergency", "1");
  if (filters.available) qs.set("available", "1");
  if (filters.maxPrice) qs.set("maxPrice", filters.maxPrice);

  const [servicesRes, techRes] = await Promise.all([
    apiOrNull<{ items: Service[] }>(`/services?category=${encodeURIComponent(category)}`),
    apiOrNull<{ items: TechCard[]; total: number }>(`/technicians?${qs.toString()}`),
  ]);
  const services = servicesRes?.items ?? [];
  const technicians = techRes?.items ?? [];
  const total = techRes?.total ?? technicians.length;

  const { h1, sub } = judulKategori(category, cat.name);
  const areaOptions = meta.areas
    .filter((a) => a.active)
    .map((a) => ({ slug: a.slug, name: a.name }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{h1}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">{sub}</p>

      {services.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {services.map((s) => (
            <Link
              key={s.id}
              href={`/booking/new?service=${s.id}&category=${category}`}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 text-sm transition-colors hover:border-primary/50"
            >
              <span className="font-medium">{s.name}</span>
              <span className="text-xs text-primary">
                {priceLabel(s.priceModel, s.price, s.unit)}
              </span>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-7 border-t border-line pt-6">
        <FilterBar basePath={`/services/${category}`} areas={areaOptions} initial={filters} />

        <p className="mt-4 text-sm text-muted" aria-live="polite">
          <span className="font-semibold text-ink">{total}</span> teknisi ditemukan
        </p>

        {technicians.length > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {technicians.map((t) => (
              <TechnicianCard key={t.id} tech={t} />
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState
              icon="🔎"
              title="Belum ada teknisi yang cocok"
              desc="Coba longgarkan filter Anda, atau pasang kebutuhan Anda dan biarkan teknisi yang mengajukan penawaran."
              action={
                <Button href="/jobs/new" variant="primary" size="md">
                  Pasang Kebutuhan
                </Button>
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
