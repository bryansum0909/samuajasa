import type { Metadata } from "next";
import Button from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Halaman Tidak Ditemukan — Samua Jasa",
  description:
    "Halaman yang Anda cari tidak ditemukan. Kembali ke beranda Samua Jasa atau jelajahi layanan teknisi terverifikasi di Manado.",
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-24 text-center">
      <span className="text-6xl" aria-hidden>
        ⚡
      </span>
      <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-muted">
        Sepertinya halaman ini sudah dipindah atau memang tidak pernah ada.
        Tenang — layanan torang tetap jalan. Coba mulai lagi dari beranda.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button href="/" size="lg">
          Kembali ke Beranda
        </Button>
        <Button href="/services" variant="secondary" size="lg">
          Lihat Semua Layanan
        </Button>
      </div>
    </div>
  );
}
