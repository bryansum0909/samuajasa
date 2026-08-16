"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { adminSaveSetting } from "@/lib/actions";
import { cn } from "@/lib/format";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Form";

export interface SettingsInitial {
  commissionPercent: number;
  whatsappAdmin: string;
  emergencyEnabled: boolean;
  emergencySurcharge: number;
  featuredMonthly: number;
  featuredEnabled: boolean;
}

/** Saklar kecil on/off. */
function Switch({
  on,
  onClick,
  disabled,
  label,
}: {
  on: boolean;
  onClick: () => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full border transition-colors disabled:opacity-50",
        on ? "border-success/50 bg-success/70" : "border-line bg-surface"
      )}
    >
      <span
        className={cn(
          "absolute left-1 top-1 size-4 rounded-full bg-white transition-transform",
          on && "translate-x-5"
        )}
      />
    </button>
  );
}

function Section({
  title,
  desc,
  savedLabel,
  saving,
  onSave,
  children,
}: {
  title: string;
  desc: string;
  savedLabel: boolean;
  saving: boolean;
  onSave: () => void;
  children: ReactNode;
}) {
  return (
    <Card className="p-5">
      <h2 className="text-base font-bold">{title}</h2>
      <p className="mt-0.5 text-sm text-muted">{desc}</p>
      <div className="mt-4 space-y-4">{children}</div>
      <div className="mt-4 flex items-center gap-3">
        <Button size="sm" onClick={onSave} disabled={saving}>
          {saving ? "Menyimpan…" : "Simpan"}
        </Button>
        {savedLabel && <span className="text-sm font-medium text-success">✓ Tersimpan</span>}
      </div>
    </Card>
  );
}

/** Form pengaturan platform — simpan per bagian via adminSaveSetting. */
export default function SettingsForm({ initial }: { initial: SettingsInitial }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);

  const [commissionPercent, setCommissionPercent] = useState(
    String(initial.commissionPercent)
  );
  const [whatsappAdmin, setWhatsappAdmin] = useState(initial.whatsappAdmin);
  const [emergencyEnabled, setEmergencyEnabled] = useState(initial.emergencyEnabled);
  const [emergencySurcharge, setEmergencySurcharge] = useState(
    String(initial.emergencySurcharge)
  );
  const [featuredMonthly, setFeaturedMonthly] = useState(String(initial.featuredMonthly));
  const [featuredEnabled, setFeaturedEnabled] = useState(initial.featuredEnabled);

  function save(key: string, value: unknown) {
    setSavingKey(key);
    setSavedKey(null);
    startTransition(async () => {
      try {
        await adminSaveSetting(key, value);
        setSavedKey(key);
        router.refresh();
        setTimeout(() => setSavedKey((k) => (k === key ? null : k)), 3000);
      } catch {
        alert("Gagal menyimpan pengaturan. Periksa koneksi lalu coba lagi.");
      } finally {
        setSavingKey(null);
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Komisi platform */}
      <Section
        title="Komisi Platform"
        desc="Persentase komisi yang dipotong dari setiap pekerjaan selesai."
        saving={savingKey === "commission"}
        savedLabel={savedKey === "commission"}
        onSave={() => {
          const percent = Number(commissionPercent);
          if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
            alert("Masukkan persentase komisi antara 0 dan 100.");
            return;
          }
          save("commission", { percent });
        }}
      >
        <Field label="Komisi (%)" required>
          <Input
            type="number"
            min={0}
            max={100}
            step={0.5}
            value={commissionPercent}
            onChange={(e) => setCommissionPercent(e.target.value)}
            className="max-w-40"
          />
        </Field>
      </Section>

      {/* WhatsApp admin */}
      <Section
        title="WhatsApp Admin"
        desc="Nomor tujuan chat bantuan dan notifikasi booking baru. Format internasional tanpa +, contoh: 6281244000100."
        saving={savingKey === "whatsapp_admin"}
        savedLabel={savedKey === "whatsapp_admin"}
        onSave={() => {
          const number = whatsappAdmin.trim();
          if (!number) {
            alert("Nomor WhatsApp admin wajib diisi.");
            return;
          }
          save("whatsapp_admin", { number });
        }}
      >
        <Field label="Nomor WhatsApp" required>
          <Input
            type="tel"
            inputMode="numeric"
            value={whatsappAdmin}
            onChange={(e) => setWhatsappAdmin(e.target.value)}
            placeholder="62812xxxxxxx"
            className="max-w-72"
          />
        </Field>
      </Section>

      {/* Layanan darurat */}
      <Section
        title="Layanan Darurat"
        desc="Fitur 'Butuh Teknisi Sekarang' dengan biaya tambahan darurat."
        saving={savingKey === "emergency"}
        savedLabel={savedKey === "emergency"}
        onSave={() => {
          const surcharge = Number(emergencySurcharge);
          if (!Number.isFinite(surcharge) || surcharge < 0) {
            alert("Masukkan persentase biaya tambahan yang valid.");
            return;
          }
          save("emergency", {
            enabled: emergencyEnabled,
            surcharge_percent: surcharge,
          });
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">Aktifkan layanan darurat</p>
            <p className="text-xs text-muted">
              Bila nonaktif, tombol darurat disembunyikan dari pengguna.
            </p>
          </div>
          <Switch
            on={emergencyEnabled}
            onClick={() => setEmergencyEnabled((v) => !v)}
            disabled={savingKey === "emergency"}
            label="Aktifkan layanan darurat"
          />
        </div>
        <Field label="Biaya tambahan darurat (%)">
          <Input
            type="number"
            min={0}
            step={1}
            value={emergencySurcharge}
            onChange={(e) => setEmergencySurcharge(e.target.value)}
            className="max-w-40"
          />
        </Field>
      </Section>

      {/* Biaya featured */}
      <Section
        title="Biaya Featured"
        desc="Biaya bulanan agar teknisi tampil sebagai unggulan di posisi teratas listing."
        saving={savingKey === "featured_fee"}
        savedLabel={savedKey === "featured_fee"}
        onSave={() => {
          const monthly = Number(featuredMonthly);
          if (!Number.isFinite(monthly) || monthly < 0) {
            alert("Masukkan nominal biaya bulanan yang valid.");
            return;
          }
          save("featured_fee", { monthly, enabled: featuredEnabled });
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">Aktifkan program featured</p>
            <p className="text-xs text-muted">
              Bila nonaktif, badge featured tidak memengaruhi urutan listing.
            </p>
          </div>
          <Switch
            on={featuredEnabled}
            onClick={() => setFeaturedEnabled((v) => !v)}
            disabled={savingKey === "featured_fee"}
            label="Aktifkan program featured"
          />
        </div>
        <Field label="Biaya bulanan (Rp)">
          <Input
            type="number"
            min={0}
            step={10000}
            value={featuredMonthly}
            onChange={(e) => setFeaturedMonthly(e.target.value)}
            className="max-w-52"
          />
        </Field>
      </Section>
    </div>
  );
}
