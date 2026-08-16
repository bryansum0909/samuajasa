import type { Metadata } from "next";
import { apiOrNull } from "@/lib/api";
import type { Meta, Service, TechCard, TechnicianFull } from "@/lib/types";
import BookingWizard from "@/components/booking/BookingWizard";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

export const metadata: Metadata = {
  title: "Buat Booking Teknisi",
  description:
    "Pesan teknisi listrik terverifikasi di Manado dalam beberapa langkah mudah — pilih kebutuhan, lokasi, waktu, dan teknisi pilihan Anda.",
};

type SP = { [key: string]: string | string[] | undefined };
const first = (v: string | string[] | undefined): string | undefined =>
  Array.isArray(v) ? v[0] : v;

export default async function BookingNewPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  const teknisiSlug = first(sp.teknisi) ?? first(sp.technician);
  const serviceParam = first(sp.service);
  const needParam = first(sp.need);
  const darurat = first(sp.darurat) === "1" || first(sp.emergency) === "1";

  const [meta, servicesRes, techRes, preTechRes] = await Promise.all([
    apiOrNull<Meta>("/meta"),
    apiOrNull<{ items: Service[] }>("/services?category=listrik"),
    apiOrNull<{ items: TechCard[]; total: number }>(
      "/technicians?category=listrik&verified=1&limit=50"
    ),
    teknisiSlug
      ? apiOrNull<{ technician: TechnicianFull }>(`/technicians/${teknisiSlug}`)
      : Promise.resolve(null),
  ]);

  if (!meta) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <EmptyState
          icon="🔌"
          title="Tidak dapat memuat formulir booking"
          desc="Server sedang tidak dapat dihubungi. Muat ulang halaman atau coba lagi sebentar lagi."
          action={<Button href="/booking/new">Muat Ulang</Button>}
        />
      </div>
    );
  }

  const services = servicesRes?.items ?? [];
  const preTech = preTechRes?.technician ?? null;

  // Pastikan teknisi preselect selalu ada di daftar pilihan.
  let technicians: TechCard[] = techRes?.items ?? [];
  if (preTech && !technicians.some((t) => t.id === preTech.id)) {
    technicians = [preTech, ...technicians];
  }

  // Param service boleh berupa slug atau id.
  const preService = serviceParam
    ? services.find((s) => s.slug === serviceParam || s.id === serviceParam) ?? null
    : null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {darurat ? "Booking Darurat" : "Buat Booking"}
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          {darurat
            ? "Lengkapi data singkat berikut — teknisi darurat akan diprioritaskan untuk Anda."
            : "Isi langkah singkat berikut, teknisi terverifikasi siap membantu Anda."}
        </p>
      </div>
      <BookingWizard
        categories={meta.categories}
        areas={meta.areas}
        services={services}
        technicians={technicians}
        preselect={{
          technicianId: preTech?.id ?? null,
          serviceId: preService?.id ?? null,
          need: needParam ?? null,
          emergency: darurat,
        }}
      />
    </div>
  );
}
