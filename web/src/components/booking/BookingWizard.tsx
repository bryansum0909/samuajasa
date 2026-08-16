"use client";

import { useMemo, useState, type ChangeEvent, type ReactNode } from "react";
import { createBooking } from "@/lib/actions";
import type { BookingInput } from "@/lib/actions";
import type { Area, Category, ScheduleType, Service, TechCard } from "@/lib/types";
import { cn, priceLabel, rupiah, scheduleLabel } from "@/lib/format";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Rating from "@/components/ui/Rating";
import Steps from "@/components/ui/Steps";
import { Field, FormError, Input, Select, Textarea } from "@/components/ui/Form";

const STEP_LABELS = ["Kategori", "Kebutuhan", "Deskripsi", "Lokasi", "Waktu", "Teknisi"];

const NEED_OPTIONS = [
  "Listrik mati",
  "Korsleting",
  "Pasang lampu",
  "Pasang stop kontak",
  "Instalasi baru",
  "Tambah titik listrik",
  "Lainnya",
];

const SCHEDULE_OPTIONS: { value: ScheduleType; label: string }[] = [
  { value: "asap", label: "⚡ Secepatnya" },
  { value: "today", label: "Hari ini" },
  { value: "tomorrow", label: "Besok" },
  { value: "date", label: "📅 Pilih tanggal & jam" },
];

export interface BookingPreselect {
  technicianId?: string | null;
  serviceId?: string | null;
  need?: string | null;
  emergency?: boolean;
}

export default function BookingWizard({
  categories,
  areas,
  services,
  technicians,
  preselect = {},
}: {
  categories: Category[];
  areas: Area[];
  services: Service[];
  technicians: TechCard[];
  preselect?: BookingPreselect;
}) {
  const listrik = categories.find((c) => c.slug === "listrik");
  const preService = preselect.serviceId
    ? services.find((s) => s.id === preselect.serviceId) ?? null
    : null;
  const initialNeed = preselect.need?.trim() || preService?.name || "";
  const emergency = Boolean(preselect.emergency);

  // ---- state wizard ----
  const [step, setStep] = useState(emergency ? 2 : 0);
  const [stepError, setStepError] = useState<string | null>(null);

  const [categoryId, setCategoryId] = useState(
    listrik?.id ?? categories.find((c) => c.active)?.id ?? ""
  );
  const [needPill, setNeedPill] = useState(
    initialNeed ? (NEED_OPTIONS.includes(initialNeed) ? initialNeed : "Lainnya") : ""
  );
  const [customNeed, setCustomNeed] = useState(
    initialNeed && !NEED_OPTIONS.includes(initialNeed) ? initialNeed : ""
  );
  const [description, setDescription] = useState("");
  const [photoLabels, setPhotoLabels] = useState<string[]>([]);
  const [nama, setNama] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [areaId, setAreaId] = useState("");
  const [landmark, setLandmark] = useState("");
  const [geo, setGeo] = useState<{ lat: number; lng: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [scheduleType, setScheduleType] = useState<ScheduleType>("asap");
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [technicianId, setTechnicianId] = useState<string | null>(
    preselect.technicianId ?? null
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const need = needPill === "Lainnya" ? customNeed.trim() || "Lainnya" : needPill;
  const areaName = areas.find((a) => a.id === areaId)?.name ?? "";
  const selectedTech = technicians.find((t) => t.id === technicianId) ?? null;

  // Teknisi yang relevan: filter berdasarkan area terpilih; teknisi preselect selalu ikut.
  const filteredTechs = useMemo(() => {
    const areaSlug = areas.find((a) => a.id === areaId)?.slug;
    let list = areaSlug
      ? technicians.filter((t) => t.areas.some((x) => x.slug === areaSlug))
      : [...technicians];
    const preId = preselect.technicianId;
    if (preId) {
      const inList = list.find((t) => t.id === preId);
      if (inList) {
        list = [inList, ...list.filter((t) => t.id !== preId)];
      } else {
        const pre = technicians.find((t) => t.id === preId);
        if (pre) list = [pre, ...list];
      }
    }
    return list;
  }, [technicians, areas, areaId, preselect.technicianId]);

  // ---- validasi per langkah ----
  function validate(s: number): string | null {
    switch (s) {
      case 0:
        return categoryId ? null : "Pilih kategori layanan terlebih dahulu.";
      case 1:
        return need ? null : "Pilih kebutuhan Anda terlebih dahulu.";
      case 2:
        return description.trim().length >= 5
          ? null
          : "Mohon jelaskan masalah Anda secara singkat (minimal 5 karakter).";
      case 3: {
        if (!nama.trim()) return "Nama wajib diisi.";
        const digits = phone.replace(/\D/g, "");
        if (digits.length < 9 || digits.length > 15)
          return "Masukkan nomor WhatsApp yang valid (contoh: 0812xxxxxxxx).";
        if (!address.trim()) return "Alamat wajib diisi.";
        if (!areaId) return "Pilih kecamatan Anda.";
        return null;
      }
      case 4:
        return scheduleType === "date" && !scheduleDate
          ? "Pilih tanggal kunjungan terlebih dahulu."
          : null;
      default:
        return null;
    }
  }

  function goNext() {
    const err = validate(step);
    if (err) {
      setStepError(err);
      return;
    }
    setStepError(null);
    setStep((s) => Math.min(s + 1, 5));
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    setStepError(null);
    setStep((s) => Math.max(s - 1, 0));
  }

  function onPhotos(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    setPhotoLabels(files.map((f) => f.name));
  }

  function useMyLocation() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoStatus("error");
      return;
    }
    setGeoStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Hanya indikator UI — koordinat tidak dikirim ke server.
        setGeo({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoStatus("done");
      },
      () => setGeoStatus("error"),
      { timeout: 10000 }
    );
  }

  async function handleSubmit() {
    // Cek ulang seluruh langkah sebelum kirim.
    for (const s of [0, 1, 2, 3, 4]) {
      const err = validate(s);
      if (err) {
        setStep(s);
        setStepError(err);
        return;
      }
    }
    setSubmitting(true);
    setSubmitError(null);
    const input: BookingInput = {
      customerName: nama.trim(),
      customerPhone: phone.trim(),
      technicianId: technicianId ?? null,
      categoryId,
      serviceId: preService?.id ?? null,
      need,
      description: description.trim(),
      address: address.trim(),
      areaId,
      landmark: landmark.trim() || undefined,
      scheduleType,
      scheduleDate: scheduleType === "date" ? scheduleDate : null,
      scheduleTime: scheduleType === "date" ? scheduleTime || null : null,
      emergency,
      photoLabels,
    };
    try {
      const res = await createBooking(input);
      if (res?.error) {
        setSubmitError(res.error);
        setSubmitting(false);
      }
    } catch (e) {
      // redirect() dari server action dilempar sebagai error khusus Next — teruskan.
      if (
        e &&
        typeof e === "object" &&
        "digest" in e &&
        String((e as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT")
      ) {
        throw e;
      }
      setSubmitError("Tidak dapat terhubung ke server. Coba lagi sebentar lagi.");
      setSubmitting(false);
    }
  }

  const estimasi = preService?.price
    ? priceLabel(preService.priceModel, preService.price, preService.unit)
    : selectedTech?.startingPrice != null
      ? `Mulai ${rupiah(selectedTech.startingPrice)}`
      : "Ditentukan setelah pengecekan teknisi";

  return (
    <Card className="p-4 sm:p-6">
      <Steps labels={STEP_LABELS} current={step} />

      {emergency && (
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3">
          <span className="text-xl" aria-hidden>⚡</span>
          <div>
            <p className="text-sm font-semibold text-danger">Mode Darurat aktif</p>
            <p className="text-xs text-muted">
              Permintaan Anda akan diprioritaskan. Lengkapi data singkat berikut.
            </p>
          </div>
        </div>
      )}

      <div className="mt-6">
        {/* ---- Langkah 1: Kategori ---- */}
        {step === 0 && (
          <StepShell
            title="Pilih kategori layanan"
            sub="Saat ini kategori Listrik sudah aktif. Kategori lain menyusul segera."
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {categories.map((c) => {
                const active = categoryId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={!c.active}
                    onClick={() => setCategoryId(c.id)}
                    className={cn(
                      "relative flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-colors",
                      active
                        ? "border-primary bg-primary/10"
                        : "border-line bg-surface hover:border-primary/40",
                      !c.active && "cursor-not-allowed opacity-50 hover:border-line"
                    )}
                  >
                    <span className="text-2xl" aria-hidden>{c.icon}</span>
                    <span className="text-sm font-semibold">{c.name}</span>
                    {!c.active && (
                      <Badge variant="muted" className="absolute right-2 top-2">
                        Segera
                      </Badge>
                    )}
                    {c.active && active && (
                      <span className="absolute right-3 top-3 font-bold text-primary" aria-hidden>
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </StepShell>
        )}

        {/* ---- Langkah 2: Kebutuhan ---- */}
        {step === 1 && (
          <StepShell title="Apa kebutuhan Anda?" sub="Pilih yang paling mendekati masalah Anda.">
            {preService && (
              <div className="mb-4 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3">
                <p className="text-xs text-muted">Layanan terpilih</p>
                <p className="font-semibold">{preService.name}</p>
                <p className="text-sm font-medium text-primary">
                  {priceLabel(preService.priceModel, preService.price, preService.unit)}
                </p>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {NEED_OPTIONS.map((n) => (
                <Pill key={n} active={needPill === n} onClick={() => setNeedPill(n)}>
                  {n}
                </Pill>
              ))}
            </div>
            {needPill === "Lainnya" && (
              <div className="mt-4">
                <Field label="Tuliskan kebutuhan Anda">
                  <Input
                    value={customNeed}
                    onChange={(e) => setCustomNeed(e.target.value)}
                    placeholder="Contoh: ganti MCB, cek meteran…"
                  />
                </Field>
              </div>
            )}
          </StepShell>
        )}

        {/* ---- Langkah 3: Deskripsi ---- */}
        {step === 2 && (
          <StepShell
            title="Jelaskan masalah Anda"
            sub="Semakin detail, semakin cepat teknisi memahami masalahnya."
          >
            {need && (
              <p className="mb-3 text-sm text-muted">
                Kebutuhan: <span className="font-semibold text-ink">{need}</span>
              </p>
            )}
            <Field label="Jelaskan masalah Anda" required>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Contoh: Listrik di rumah mati sebagian sejak tadi malam, MCB sudah dicoba dinaikkan tapi turun lagi…"
              />
            </Field>
            <div className="mt-4">
              <label className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-line bg-surface px-4 py-6 text-center transition-colors hover:border-primary/40">
                <span className="text-2xl" aria-hidden>📷</span>
                <span className="text-sm font-medium">Tambah foto (opsional)</span>
                <span className="text-xs text-muted">JPG/PNG — boleh lebih dari satu</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={onPhotos}
                />
              </label>
              {photoLabels.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {photoLabels.map((p) => (
                    <span
                      key={p}
                      className="max-w-56 truncate rounded-full bg-card2 px-2.5 py-1 text-xs text-muted"
                    >
                      🖼 {p}
                    </span>
                  ))}
                </div>
              )}
              <p className="mt-2 text-xs text-muted">
                Foto membantu teknisi memahami masalah; foto asli dapat dikirim via WhatsApp
                setelah booking.
              </p>
            </div>
          </StepShell>
        )}

        {/* ---- Langkah 4: Lokasi ---- */}
        {step === 3 && (
          <StepShell title="Di mana lokasi Anda?" sub="Data kontak untuk konfirmasi teknisi.">
            <div className="space-y-4">
              <Field label="Nama" required>
                <Input
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Nama Anda"
                  autoComplete="name"
                />
              </Field>
              <Field label="No. WhatsApp" required hint="Teknisi akan menghubungi nomor ini.">
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  inputMode="tel"
                  autoComplete="tel"
                />
              </Field>
              <Field label="Alamat" required>
                <Textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Nama jalan, nomor rumah, kelurahan…"
                  className="min-h-20"
                />
              </Field>
              <Field label="Kecamatan" required>
                <Select value={areaId} onChange={(e) => setAreaId(e.target.value)}>
                  <option value="">Pilih kecamatan…</option>
                  {areas
                    .filter((a) => a.active)
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                </Select>
              </Field>
              <Field label="Patokan" hint="Opsional — memudahkan teknisi menemukan lokasi.">
                <Input
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Contoh: seberang Indomaret, pagar hijau"
                />
              </Field>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={useMyLocation}
                  disabled={geoStatus === "loading"}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium transition-colors hover:border-primary/40 disabled:opacity-60"
                >
                  📍 {geoStatus === "loading" ? "Mengambil lokasi…" : "Gunakan lokasi saya"}
                </button>
                {geoStatus === "done" && geo && (
                  <span className="text-xs font-medium text-success">
                    ✓ Pin lokasi tersimpan ({geo.lat.toFixed(4)}, {geo.lng.toFixed(4)})
                  </span>
                )}
                {geoStatus === "error" && (
                  <span className="text-xs text-danger">
                    Tidak bisa mengambil lokasi — isi alamat secara manual.
                  </span>
                )}
              </div>
            </div>
          </StepShell>
        )}

        {/* ---- Langkah 5: Waktu ---- */}
        {step === 4 && (
          <StepShell title="Kapan teknisi datang?" sub="Pilih waktu kunjungan yang Anda inginkan.">
            <div className="flex flex-wrap gap-2">
              {SCHEDULE_OPTIONS.map((o) => (
                <Pill
                  key={o.value}
                  active={scheduleType === o.value}
                  onClick={() => setScheduleType(o.value)}
                >
                  {o.label}
                </Pill>
              ))}
            </div>
            {scheduleType === "date" && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Tanggal" required>
                  <Input
                    type="date"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                  />
                </Field>
                <Field label="Jam">
                  <Input
                    type="time"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                  />
                </Field>
              </div>
            )}
          </StepShell>
        )}

        {/* ---- Langkah 6: Teknisi + ringkasan ---- */}
        {step === 5 && (
          <StepShell
            title="Pilih teknisi"
            sub={
              areaName
                ? `Teknisi terverifikasi yang melayani ${areaName}.`
                : "Teknisi listrik terverifikasi di Manado."
            }
          >
            <div className="space-y-2.5">
              <TechOption
                selected={technicianId === null}
                onSelect={() => setTechnicianId(null)}
              />
              {filteredTechs.map((t) => (
                <TechOption
                  key={t.id}
                  tech={t}
                  selected={technicianId === t.id}
                  preselected={t.id === preselect.technicianId}
                  onSelect={() => setTechnicianId(t.id)}
                />
              ))}
            </div>
            {filteredTechs.length === 0 && (
              <p className="mt-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
                Belum ada teknisi terdaftar di area ini — pilih{" "}
                <span className="font-semibold text-ink">
                  &ldquo;Biarkan Samua Jasa memilihkan&rdquo;
                </span>{" "}
                dan kami carikan untuk Anda.
              </p>
            )}

            <div className="mt-6 rounded-2xl border border-line bg-surface p-4 sm:p-5">
              <p className="mb-3 text-sm font-bold">Ringkasan Pesanan</p>
              <dl className="space-y-2">
                <SummaryRow label="Kebutuhan" value={need || "—"} />
                {preService && <SummaryRow label="Layanan" value={preService.name} />}
                <SummaryRow
                  label="Jadwal"
                  value={scheduleLabel(
                    scheduleType,
                    scheduleDate || null,
                    scheduleTime || null
                  )}
                />
                <SummaryRow
                  label="Alamat"
                  value={`${address.trim()}${areaName ? `, ${areaName}` : ""}`}
                />
                {landmark.trim() && <SummaryRow label="Patokan" value={landmark.trim()} />}
                <SummaryRow
                  label="Teknisi"
                  value={selectedTech ? selectedTech.businessName : "Dipilihkan Samua Jasa"}
                />
                <SummaryRow label="Estimasi" value={estimasi} />
              </dl>
              {emergency && (
                <Badge variant="danger" className="mt-3">
                  ⚡ Darurat — diprioritaskan
                </Badge>
              )}
            </div>
          </StepShell>
        )}
      </div>

      <div className="mt-5 space-y-3">
        <FormError error={stepError ?? submitError} />
        <div className="flex items-center gap-3">
          {step > (emergency ? 2 : 0) ? (
            <Button variant="ghost" onClick={goBack} disabled={submitting}>
              ← Kembali
            </Button>
          ) : (
            <span />
          )}
          {step < 5 ? (
            <Button size="lg" onClick={goNext} className="ml-auto min-w-36">
              Lanjut →
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={handleSubmit}
              disabled={submitting}
              className="ml-auto flex-1"
            >
              {submitting ? (
                <>
                  <span
                    className="size-4 animate-spin rounded-full border-2 border-[#0b1220]/30 border-t-[#0b1220]"
                    aria-hidden
                  />
                  Membuat booking…
                </>
              ) : (
                "Buat Booking"
              )}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

/* ---------- sub-komponen kecil ---------- */

function StepShell({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <h2 className="text-lg font-bold tracking-tight sm:text-xl">{title}</h2>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-[#0b1220]"
          : "border-line bg-surface text-ink hover:border-primary/50"
      )}
    >
      {children}
    </button>
  );
}

function TechOption({
  tech,
  selected,
  preselected,
  onSelect,
}: {
  tech?: TechCard;
  selected: boolean;
  preselected?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors",
        selected
          ? "border-primary bg-primary/10"
          : "border-line bg-surface hover:border-primary/40"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
          selected ? "border-primary" : "border-line"
        )}
      >
        {selected && <span className="size-2.5 rounded-full bg-primary" />}
      </span>
      {tech ? (
        <>
          <Avatar name={tech.businessName} color={tech.avatarColor} size="sm" />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-sm font-semibold">{tech.businessName}</span>
              {tech.verified && <Badge variant="verified">✓</Badge>}
              {preselected && <Badge variant="primary">Pilihan Anda</Badge>}
            </span>
            <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
              <Rating value={tech.rating} count={tech.reviewCount} className="!text-xs" />
              <span>{tech.jobsDone} pekerjaan</span>
              {tech.startingPrice != null && (
                <span className="font-medium text-primary">
                  Mulai {rupiah(tech.startingPrice)}
                </span>
              )}
            </span>
          </span>
        </>
      ) : (
        <>
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-card2 text-base"
            aria-hidden
          >
            🤝
          </span>
          <span className="flex-1">
            <span className="block text-sm font-semibold">Biarkan Samua Jasa memilihkan</span>
            <span className="block text-xs text-muted">
              Kami carikan teknisi terbaik yang tersedia di area Anda.
            </span>
          </span>
        </>
      )}
    </button>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}
