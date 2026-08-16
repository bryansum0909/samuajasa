import type { Metadata } from "next";
import Link from "next/link";
import { apiOrNull } from "@/lib/api";
import type { Meta, Review, TechCard, TechnicianFull } from "@/lib/types";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import CategoryGrid from "@/components/CategoryGrid";
import ReviewCard from "@/components/ReviewCard";
import TechnicianCard from "@/components/TechnicianCard";
import AreaChips from "@/components/home/AreaChips";
import EmergencyBanner from "@/components/home/EmergencyBanner";
import FinalCta from "@/components/home/FinalCta";
import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import WhyUs from "@/components/home/WhyUs";

export const metadata: Metadata = {
  title: "Samua Jasa — Cari Teknisi & Jasa Terpercaya di Manado",
  description:
    "Butuh teknisi? Cari jasa terpercaya di Manado — instalasi listrik, perbaikan darurat, dan kebutuhan rumah lainnya. Teknisi lokal terverifikasi, harga transparan, booking kurang dari 2 menit.",
};

interface TechDetail {
  technician: TechnicianFull;
  reviews: Review[];
}

export default async function HomePage() {
  const [meta, featured, andi, kawanua] = await Promise.all([
    apiOrNull<Meta>("/meta"),
    apiOrNull<{ items: TechCard[]; total: number }>("/technicians?category=listrik&limit=4"),
    apiOrNull<TechDetail>("/technicians/andi-electrical"),
    apiOrNull<TechDetail>("/technicians/kawanua-listrik"),
  ]);

  const areas = (meta?.areas ?? [])
    .filter((a) => a.active)
    .sort((a, b) => a.sort - b.sort)
    .map((a) => ({ slug: a.slug, name: a.name }));

  const reviews = [...(andi?.reviews ?? []), ...(kawanua?.reviews ?? [])]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  return (
    <div className="bg-bg">
      {/* Hero + Search */}
      <Hero areas={areas} />

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:space-y-20 sm:py-16">
        {/* Kategori Populer */}
        <section>
          <SectionHeading
            title="Kategori Populer"
            sub="Mulai dari listrik — kategori lain segera menyusul."
            action={
              <Link href="/services" className="text-sm font-medium text-primary hover:underline">
                Semua Kategori →
              </Link>
            }
          />
          {meta && meta.categories.length > 0 ? (
            <CategoryGrid categories={meta.categories} />
          ) : (
            <EmptyState
              icon="🗂️"
              title="Kategori belum dapat dimuat"
              desc="Terjadi kendala saat mengambil data. Silakan muat ulang halaman sebentar lagi."
              action={
                <Button href="/services" variant="secondary" size="sm">
                  Buka Halaman Jasa
                </Button>
              }
            />
          )}
        </section>

        {/* Emergency */}
        <section>
          <EmergencyBanner />
        </section>

        {/* Cara Kerja */}
        <section>
          <SectionHeading
            title="Cara Kerja"
            sub="Empat langkah mudah — dari butuh sampai beres."
          />
          <HowItWorks />
        </section>

        {/* Teknisi Unggulan */}
        <section>
          <SectionHeading
            title="Teknisi Unggulan"
            sub="Teknisi listrik terbaik pilihan customer Manado."
            action={
              <Link
                href="/services/listrik"
                className="text-sm font-medium text-primary hover:underline"
              >
                Lihat Semua →
              </Link>
            }
          />
          {featured && featured.items.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featured.items.map((t) => (
                <TechnicianCard key={t.id} tech={t} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon="🧑‍🔧"
              title="Teknisi belum dapat dimuat"
              desc="Daftar teknisi unggulan sedang tidak tersedia. Coba lihat semua teknisi listrik."
              action={
                <Button href="/services/listrik" variant="secondary" size="sm">
                  Lihat Teknisi Listrik
                </Button>
              }
            />
          )}
        </section>

        {/* Area Layanan */}
        <section>
          <SectionHeading
            title="Area Layanan"
            sub="Torang jangkau seluruh Manado dan sekitarnya."
          />
          {areas.length > 0 ? (
            <AreaChips areas={areas} />
          ) : (
            <EmptyState
              icon="📍"
              title="Area belum dapat dimuat"
              desc="Data area layanan sedang tidak tersedia. Silakan coba lagi nanti."
            />
          )}
        </section>

        {/* Kenapa Samua Jasa */}
        <section>
          <SectionHeading
            title="Kenapa Samua Jasa?"
            sub="Cara paling gampang pesan jasa terpercaya di Manado."
          />
          <WhyUs />
        </section>

        {/* Ulasan Customer */}
        <section>
          <SectionHeading
            title="Kata Customer Torang"
            sub="Ulasan asli dari customer yang sudah pakai Samua Jasa."
          />
          {reviews.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {reviews.map((r) => (
                <ReviewCard key={r.id} review={r} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon="⭐"
              title="Belum ada ulasan untuk ditampilkan"
              desc="Ulasan customer akan tampil di sini setelah pekerjaan pertama selesai."
            />
          )}
        </section>

        {/* CTA akhir */}
        <section>
          <FinalCta />
        </section>
      </div>
    </div>
  );
}
