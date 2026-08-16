import type { Metadata } from "next";
import { apiOrNull } from "@/lib/api";
import { rupiah } from "@/lib/format";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import SettingsForm, { type SettingsInitial } from "@/components/admin/SettingsForm";

export const metadata: Metadata = {
  title: "Pengaturan Platform",
  description:
    "Pengaturan Samua Jasa: komisi platform, WhatsApp admin, layanan darurat, dan biaya featured.",
};

interface PlanInfo {
  price?: number;
  quota_quotes?: number;
}

export default async function AdminPengaturanPage() {
  const data = await apiOrNull<{ settings: Record<string, unknown> }>("/admin/settings");

  if (!data) {
    return (
      <>
        <SectionHeading
          title="Pengaturan Platform"
          sub="Komisi, kontak admin, dan fitur platform."
        />
        <EmptyState
          icon="📡"
          title="Pengaturan tidak dapat dimuat"
          desc="Server API belum merespons. Muat ulang halaman ini sebentar lagi."
        />
      </>
    );
  }

  const s = data.settings;
  const commission = (s.commission ?? {}) as { percent?: number };
  const wa = (s.whatsapp_admin ?? {}) as { number?: string };
  const emergency = (s.emergency ?? {}) as { enabled?: boolean; surcharge_percent?: number };
  const featuredFee = (s.featured_fee ?? {}) as { monthly?: number; enabled?: boolean };
  const plans = (s.plans ?? null) as Record<string, PlanInfo> | null;

  const initial: SettingsInitial = {
    commissionPercent: Number(commission.percent ?? 15),
    whatsappAdmin: String(wa.number ?? ""),
    emergencyEnabled: Boolean(emergency.enabled ?? false),
    emergencySurcharge: Number(emergency.surcharge_percent ?? 25),
    featuredMonthly: Number(featuredFee.monthly ?? 150000),
    featuredEnabled: Boolean(featuredFee.enabled ?? true),
  };

  const planOrder = ["free", "pro", "premium"].filter((k) => plans && plans[k]);

  return (
    <>
      <SectionHeading
        title="Pengaturan Platform"
        sub="Setiap bagian disimpan terpisah — tekan Simpan pada bagian yang diubah."
      />

      <SettingsForm initial={initial} />

      {/* Info plans (read-only) */}
      <Card className="mt-4 p-5">
        <h2 className="text-base font-bold">Plan Berlangganan Teknisi</h2>
        <p className="mt-0.5 text-sm text-muted">
          Informasi saja — plan per teknisi diatur dari halaman detail teknisi.
        </p>
        {!plans || planOrder.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted">Data plan belum tersedia.</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {planOrder.map((key) => {
              const p = plans[key];
              const quota = Number(p.quota_quotes ?? 0);
              return (
                <div key={key} className="rounded-xl border border-line bg-surface p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold capitalize">{key}</p>
                    <Badge
                      variant={key === "premium" ? "primary" : key === "pro" ? "verified" : "muted"}
                      className="capitalize"
                    >
                      {key}
                    </Badge>
                  </div>
                  <p className="mt-2 text-lg font-bold">
                    {Number(p.price ?? 0) === 0 ? "Gratis" : `${rupiah(Number(p.price ?? 0))}/bln`}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {quota < 0 ? "Penawaran job tak terbatas" : `${quota} penawaran job/bulan`}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </>
  );
}
