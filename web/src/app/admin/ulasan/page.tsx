import type { Metadata } from "next";
import { apiOrNull } from "@/lib/api";
import type { Review } from "@/lib/types";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import ReviewAdminRow from "@/components/admin/ReviewAdminRow";

export const metadata: Metadata = {
  title: "Moderasi Ulasan",
  description:
    "Moderasi ulasan pelanggan Samua Jasa: tinjau dan hapus ulasan yang melanggar ketentuan.",
};

type AdminReview = Review & { bookingCode?: string | null };

export default async function AdminUlasanPage() {
  const data = await apiOrNull<{ items: AdminReview[] }>("/admin/reviews");
  const items = data?.items ?? [];

  return (
    <>
      <SectionHeading
        title="Moderasi Ulasan"
        sub="Ulasan yang dihapus akan menghitung ulang rating teknisi terkait."
      />

      {data === null ? (
        <EmptyState
          icon="📡"
          title="Data ulasan tidak dapat dimuat"
          desc="Server API belum merespons. Muat ulang halaman ini sebentar lagi."
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon="⭐"
          title="Belum ada ulasan"
          desc="Ulasan pelanggan akan muncul di sini setelah booking selesai dan diulas."
        />
      ) : (
        <div className="space-y-3">
          {items.map((r) => (
            <ReviewAdminRow key={r.id} review={r} />
          ))}
        </div>
      )}
    </>
  );
}
