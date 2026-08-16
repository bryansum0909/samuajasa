import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { api, apiOrNull, ApiError } from "@/lib/api";
import type { GalleryItem, Review, Service, TechnicianFull } from "@/lib/types";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import ReviewCard from "@/components/ReviewCard";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ServiceList from "@/components/profile/ServiceList";
import GalleryGrid from "@/components/profile/GalleryGrid";
import ReviewSummary from "@/components/profile/ReviewSummary";
import { BookingSidebar, BookingStickyBar } from "@/components/profile/BookingCTA";

type ProfileData = {
  technician: TechnicianFull;
  services: Service[];
  areas: { slug: string; name: string }[];
  reviews: Review[];
  gallery: GalleryItem[];
};

type Params = { slug: string };

/**
 * Ambil profil teknisi.
 * - "not-found": API hidup dan menjawab 404 → notFound().
 * - null: API mati / error lain → tampilkan EmptyState.
 */
async function fetchProfile(slug: string): Promise<ProfileData | "not-found" | null> {
  try {
    return await api<ProfileData>(`/technicians/${encodeURIComponent(slug)}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return "not-found";
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await apiOrNull<ProfileData>(`/technicians/${encodeURIComponent(slug)}`);
  if (!data) {
    return {
      title: "Profil Teknisi — Samua Jasa",
      description:
        "Lihat profil teknisi listrik terverifikasi di Manado: layanan, harga, dan ulasan pelanggan di Samua Jasa.",
    };
  }
  const t = data.technician;
  const areaName = data.areas[0]?.name ?? t.areas[0]?.name ?? "Manado";
  return {
    title: `${t.businessName} — Teknisi Listrik ${areaName} Manado`,
    description: `Pesan jasa listrik ${t.businessName} di ${areaName}, Manado. Rating ${Number(
      t.rating || 0
    ).toFixed(1)} dari ${t.reviewCount} ulasan, ${t.jobsDone} pekerjaan selesai. Booking mudah di Samua Jasa.`,
  };
}

export default async function TeknisiProfilePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const data = await fetchProfile(slug);

  if (data === "not-found") notFound();

  if (!data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <EmptyState
          icon="⚠️"
          title="Profil tidak dapat dimuat"
          desc="Terjadi kendala saat mengambil data teknisi. Silakan muat ulang halaman atau coba lagi beberapa saat lagi."
          action={
            <Button href="/services/listrik" variant="secondary">
              Kembali ke daftar teknisi
            </Button>
          }
        />
      </div>
    );
  }

  const { technician, services, areas, reviews, gallery } = data;
  const areaChips = areas.length > 0 ? areas : technician.areas;
  const firstAreaName = areaChips[0]?.name ?? null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-24 md:pb-12">
      <ProfileHeader technician={technician} areas={areaChips} />

      <div className="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-8">
        <div className="min-w-0 space-y-10">
          {/* Bio & Spesialisasi */}
          {(technician.bio || technician.specialties.length > 0) && (
            <section>
              <SectionHeading title="Tentang Teknisi" />
              {technician.bio && (
                <p className="text-sm leading-relaxed text-ink/90">{technician.bio}</p>
              )}
              {technician.specialties.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {technician.specialties.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Layanan & Harga */}
          <section>
            <SectionHeading
              title="Layanan & Harga"
              sub="Pilih layanan yang Anda butuhkan, lalu pesan langsung."
            />
            {services.length > 0 ? (
              <ServiceList services={services} technicianSlug={technician.slug} />
            ) : (
              <EmptyState
                icon="🧰"
                title="Belum ada layanan"
                desc="Teknisi ini belum mencantumkan daftar layanan. Hubungi via WhatsApp untuk menanyakan kebutuhan Anda."
              />
            )}
          </section>

          {/* Galeri Pekerjaan */}
          {gallery.length > 0 && (
            <section>
              <SectionHeading
                title="Galeri Pekerjaan"
                sub="Dokumentasi hasil pekerjaan terakhir."
              />
              <GalleryGrid items={gallery} />
            </section>
          )}

          {/* Ulasan */}
          <section>
            <SectionHeading
              title={`Ulasan Pelanggan${reviews.length > 0 ? ` (${reviews.length})` : ""}`}
            />
            {reviews.length > 0 ? (
              <>
                <ReviewSummary reviews={reviews} />
                <div className="mt-4 space-y-3">
                  {reviews.map((r) => (
                    <ReviewCard key={r.id} review={r} />
                  ))}
                </div>
              </>
            ) : (
              <EmptyState
                icon="⭐"
                title="Belum ada ulasan"
                desc="Jadilah pelanggan pertama yang memberi ulasan untuk teknisi ini."
              />
            )}
          </section>
        </div>

        {/* Sidebar pemesanan (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <BookingSidebar technician={technician} areaName={firstAreaName} />
          </div>
        </aside>
      </div>

      {/* CTA bawah (mobile) */}
      <BookingStickyBar technician={technician} areaName={firstAreaName} />
    </div>
  );
}
