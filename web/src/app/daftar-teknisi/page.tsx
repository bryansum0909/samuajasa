import type { Metadata } from "next";
import { apiOrNull } from "@/lib/api";
import type { Meta, Service } from "@/lib/types";
import TechnicianRegisterForm from "@/components/account/TechnicianRegisterForm";

export const metadata: Metadata = {
  title: "Daftar Teknisi",
  description:
    "Gabung jadi mitra teknisi Samua Jasa. Dapatkan customer baru di Manado — gratis untuk mulai, bayar komisi hanya saat dapat kerjaan.",
};

const BENEFITS = [
  {
    icon: "⚡",
    title: "Dapatkan customer baru",
    desc: "Warga Manado mencari jasa listrik setiap hari. Profil Anda tampil di hasil pencarian dan rekomendasi.",
  },
  {
    icon: "🆓",
    title: "Gratis untuk mulai",
    desc: "Tanpa biaya pendaftaran, tanpa biaya bulanan. Cukup lengkapi profil dan mulai terima order.",
  },
  {
    icon: "🤝",
    title: "Bayar komisi hanya saat dapat kerjaan",
    desc: "Komisi kecil dipotong hanya dari order yang selesai. Tidak ada kerjaan, tidak ada biaya.",
  },
];

const STEPS = [
  {
    title: "Lengkapi profil",
    desc: "Isi formulir pendaftaran dengan data usaha, area, dan layanan Anda.",
  },
  {
    title: "Admin verifikasi",
    desc: "Kirim foto KTP & selfie ke WhatsApp admin untuk proses verifikasi (1×24 jam).",
  },
  {
    title: "Mulai terima order",
    desc: "Profil terverifikasi tampil ke customer — order pertama torang bantu promosikan.",
  },
];

export default async function DaftarTeknisiPage() {
  const [meta, servicesRes] = await Promise.all([
    apiOrNull<Meta>("/meta"),
    apiOrNull<{ items: Service[] }>("/services?category=listrik"),
  ]);
  const areas = (meta?.areas ?? []).filter((a) => a.active);
  const services = (servicesRes?.items ?? []).filter((s) => s.active);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        {/* Kolom kiri: benefit & langkah */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Mitra Samua Jasa
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Jadi Penyedia Jasa, Kembangkan Usaha Anda
          </h1>
          <p className="mt-3 text-muted">
            Torang bantu usaha jasa Anda ketemu lebih banyak customer di Manado. Daftar sekali,
            order datang sendiri.
          </p>

          <div className="mt-8 space-y-4">
            {BENEFITS.map((b) => (
              <div
                key={b.title}
                className="flex items-start gap-4 rounded-2xl border border-line bg-card p-4 sm:p-5"
              >
                <span className="text-2xl" aria-hidden>
                  {b.icon}
                </span>
                <div>
                  <h3 className="font-semibold">{b.title}</h3>
                  <p className="mt-0.5 text-sm text-muted">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <h2 className="mt-10 text-lg font-bold">Cara verifikasinya gampang</h2>
          <ol className="mt-4 space-y-5">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex items-start gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-[#0b1220]">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{s.title}</h3>
                  <p className="mt-0.5 text-sm text-muted">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Kolom kanan: form */}
        <div className="rounded-2xl border border-line bg-card p-6 sm:p-8 lg:self-start">
          <h2 className="text-xl font-bold tracking-tight">Formulir Pendaftaran Teknisi</h2>
          <p className="mt-1 text-sm text-muted">
            Isi data di bawah — akun langsung aktif dengan status menunggu verifikasi.
          </p>
          <div className="mt-6">
            <TechnicianRegisterForm areas={areas} services={services} />
          </div>
        </div>
      </div>
    </div>
  );
}
