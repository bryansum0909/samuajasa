import type { Metadata } from "next";
import Link from "next/link";
import { apiOrNull } from "@/lib/api";
import type { Meta, Service, TechCard } from "@/lib/types";
import { priceLabel } from "@/lib/format";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import SearchBar from "@/components/SearchBar";
import TechnicianCard from "@/components/TechnicianCard";

export const metadata: Metadata = {
  title: "Cari Jasa & Teknisi",
  description:
    "Cari layanan dan teknisi terpercaya di Manado. Ketik kebutuhan Anda, pilih lokasi, dan pesan teknisi dalam hitungan menit bersama Samua Jasa.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(v: string | string[] | undefined): string {
  return Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
}

export default async function CariPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = first(sp.q).trim();
  const area = first(sp.area);

  const qs = new URLSearchParams();
  if (q) qs.set("q", q);
  if (area) qs.set("area", area);

  const [meta, hasil] = await Promise.all([
    apiOrNull<Meta>("/meta"),
    apiOrNull<{ services: Service[]; technicians: TechCard[] }>(`/search?${qs.toString()}`),
  ]);

  const services = hasil?.services ?? [];
  const technicians = hasil?.technicians ?? [];
  const kosong = services.length === 0 && technicians.length === 0;
  const areaName = meta?.areas.find((a) => a.slug === area)?.name;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
        {q ? (
          <>
            Hasil pencarian &ldquo;{q}&rdquo;
            {areaName ? <span className="text-muted"> di {areaName}</span> : null}
          </>
        ) : (
          "Cari Jasa & Teknisi"
        )}
      </h1>

      <div className="mt-4">
        <SearchBar
          areas={(meta?.areas ?? [])
            .filter((a) => a.active)
            .map((a) => ({ slug: a.slug, name: a.name }))}
          defaultQ={q}
          defaultArea={area}
        />
      </div>

      {kosong ? (
        <div className="mt-8">
          <EmptyState
            icon="🔎"
            title="Tidak ada hasil yang cocok"
            desc={
              q
                ? `Torang belum menemukan hasil untuk "${q}". Coba kata kunci lain seperti "instalasi listrik" atau "perbaikan", atau pasang kebutuhan Anda agar teknisi yang menawarkan.`
                : "Coba masukkan kata kunci kebutuhan Anda, atau pasang kebutuhan agar teknisi yang mengajukan penawaran."
            }
            action={
              <Button href="/jobs/new" variant="primary" size="md">
                Pasang Kebutuhan
              </Button>
            }
          />
        </div>
      ) : (
        <>
          {services.length > 0 && (
            <section className="mt-8">
              <SectionHeading
                title="Layanan"
                sub={`${services.length} layanan cocok dengan pencarian Anda.`}
              />
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((s) => (
                  <Link
                    key={s.id}
                    href={`/booking/new?service=${s.id}&category=listrik`}
                    className="flex flex-col rounded-2xl border border-line bg-card p-4 transition-colors hover:border-primary/40"
                  >
                    <p className="font-semibold">{s.name}</p>
                    {s.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-muted">{s.description}</p>
                    )}
                    <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                      <span className="text-sm font-bold text-primary">
                        {priceLabel(s.priceModel, s.price, s.unit)}
                      </span>
                      <span className="text-xs font-medium text-muted">Pesan →</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {technicians.length > 0 && (
            <section className="mt-10">
              <SectionHeading
                title="Teknisi"
                sub={`${technicians.length} teknisi ditemukan${areaName ? ` di ${areaName}` : ""}.`}
              />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {technicians.map((t) => (
                  <TechnicianCard key={t.id} tech={t} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
