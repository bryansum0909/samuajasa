import type { Metadata } from "next";
import { apiOrNull } from "@/lib/api";
import { getSession } from "@/lib/session";
import type { Meta } from "@/lib/types";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import JobForm from "@/components/jobs/JobForm";

export const metadata: Metadata = {
  title: "Pasang Kebutuhan Jasa — Samua Jasa",
  description:
    "Pasang kebutuhan jasa Anda di Manado secara gratis dan terima penawaran harga langsung dari beberapa teknisi terverifikasi.",
};

export default async function JobNewPage() {
  const [meta, session] = await Promise.all([apiOrNull<Meta>("/meta"), getSession()]);

  const categories = (meta?.categories ?? []).filter((c) => c.active);
  const areas = (meta?.areas ?? []).filter((a) => a.active);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Pasang Kebutuhan</h1>
        <p className="mt-2 text-sm text-muted">
          Isi detail kebutuhan Anda di bawah. Setelah tayang, teknisi yang cocok akan mengirim
          penawaran harga — Anda tinggal membandingkan lalu memilih.
        </p>
      </div>

      {categories.length === 0 || areas.length === 0 ? (
        <EmptyState
          icon="📡"
          title="Formulir belum dapat dimuat"
          desc="Data kategori dan area sedang tidak tersedia. Silakan muat ulang halaman sebentar lagi."
          action={<Button href="/jobs">Kembali ke Permintaan Jasa</Button>}
        />
      ) : (
        <Card className="p-5 sm:p-7">
          <JobForm
            categories={categories}
            areas={areas}
            defaultName={session?.name || undefined}
          />
        </Card>
      )}
    </div>
  );
}
