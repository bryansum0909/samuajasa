import type { Metadata } from "next";
import { apiOrNull } from "@/lib/api";
import type { TechCard } from "@/lib/types";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import TechnicianCard from "@/components/TechnicianCard";

export const metadata: Metadata = {
  title: "Teknisi Favorit",
  description: "Daftar teknisi favorit Anda di Samua Jasa — pesan lagi dengan sekali klik.",
};

export default async function AkunFavoritPage() {
  const res = await apiOrNull<{ items: TechCard[] }>("/me/favorites");
  const favorites = res?.items ?? [];

  return (
    <div>
      <SectionHeading
        title="Teknisi Favorit"
        sub="Teknisi andalan yang Anda simpan — gampang dipesan ulang kapan saja."
      />

      {res === null ? (
        <EmptyState
          icon="📡"
          title="Data belum dapat dimuat"
          desc="Kami tidak dapat terhubung ke server. Coba muat ulang halaman sebentar lagi."
        />
      ) : favorites.length === 0 ? (
        <EmptyState
          icon="❤️"
          title="Belum ada teknisi favorit"
          desc="Simpan teknisi yang Anda sukai dari halaman profilnya agar mudah dipesan lagi."
          action={<Button href="/services">Jelajahi Teknisi</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((tech) => (
            <TechnicianCard key={tech.id} tech={tech} />
          ))}
        </div>
      )}
    </div>
  );
}
