import type { Metadata } from "next";
import { apiOrNull } from "@/lib/api";
import type { Area, Meta, Plan, Service, TechnicianFull, TechnicianStatus, TechOverview } from "@/lib/types";
import ProfileForm from "@/components/mitra/ProfileForm";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Rating from "@/components/ui/Rating";
import SectionHeading from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Profil Usaha — Mitra",
  description:
    "Kelola profil usaha Anda sebagai mitra Samua Jasa: bio, spesialisasi, harga, jam kerja, area layanan, dan layanan yang ditawarkan.",
};

const STATUS_BADGE: Record<TechnicianStatus, { label: string; variant: "verified" | "warning" | "danger" }> = {
  verified: { label: "✔ Terverifikasi", variant: "verified" },
  pending: { label: "Menunggu Verifikasi", variant: "warning" },
  suspended: { label: "Ditangguhkan", variant: "danger" },
};

const PLAN_BADGE: Record<Plan, { label: string; variant: "muted" | "primary" | "success" }> = {
  free: { label: "Paket Free", variant: "muted" },
  pro: { label: "Paket Pro", variant: "primary" },
  premium: { label: "Paket Premium", variant: "success" },
};

export default async function MitraProfilPage() {
  const [overview, meta, servicesRes] = await Promise.all([
    apiOrNull<TechOverview>("/tech/overview"),
    apiOrNull<Meta>("/meta"),
    apiOrNull<{ items: Service[] }>("/services?category=listrik"),
  ]);

  if (!overview) {
    return (
      <EmptyState
        icon="👤"
        title="Profil belum dapat dimuat"
        desc="Kami tidak dapat mengambil data profil Anda saat ini. Muat ulang halaman sebentar lagi."
      />
    );
  }

  const profile = overview.profile;

  // Detail publik untuk nilai awal checkbox area & layanan (berisi ID).
  const detail = await apiOrNull<{ technician: TechnicianFull; services: Service[]; areas: Area[] }>(
    `/technicians/${profile.slug}`
  );

  const areas = (meta?.areas ?? []).filter((a) => a.active);
  const services = (servicesRes?.items ?? []).filter((s) => s.active);

  const initialAreaIds =
    detail?.areas.map((a) => a.id) ??
    areas.filter((a) => profile.areas.some((pa) => pa.slug === a.slug)).map((a) => a.id);
  const initialServiceIds = detail?.services.map((s) => s.id) ?? [];

  const statusBadge = STATUS_BADGE[profile.status] ?? STATUS_BADGE.pending;
  const planBadge = PLAN_BADGE[profile.plan] ?? PLAN_BADGE.free;

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Profil Usaha"
        sub="Profil yang lengkap dan menarik membantu Anda mendapatkan lebih banyak order."
      />

      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={profile.businessName} color={profile.avatarColor} size="lg" />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold">{profile.businessName}</h2>
            <Rating value={profile.rating} count={profile.reviewCount} className="mt-0.5" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
            <Badge variant={planBadge.variant}>{planBadge.label}</Badge>
          </div>
        </div>
        {profile.status === "pending" && (
          <p className="mt-4 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-ink/90">
            Profil Anda masih menunggu verifikasi admin dan belum tampil di pencarian customer.
          </p>
        )}
      </Card>

      <Card className="p-4 sm:p-6">
        <ProfileForm
          initial={{
            bio: profile.bio,
            specialties: profile.specialties,
            startingPrice: profile.startingPrice,
            workHours: profile.workHours,
            emergency: profile.emergency,
          }}
          areas={areas.map((a) => ({ id: a.id, name: a.name }))}
          services={services.map((s) => ({ id: s.id, name: s.name }))}
          initialAreaIds={initialAreaIds}
          initialServiceIds={initialServiceIds}
        />
      </Card>
    </div>
  );
}
