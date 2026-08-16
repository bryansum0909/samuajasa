import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import MitraTabs from "@/components/mitra/MitraTabs";
import type { ReactNode } from "react";

export default async function MitraLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login?next=/mitra");
  if (session.role !== "technician") {
    redirect(session.role === "admin" ? "/admin" : "/akun");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Dashboard Mitra</h1>
        <p className="mt-1 text-sm text-muted">
          Halo, {session.name || "Mitra"} — kelola pesanan, penawaran, dan profil usaha Anda di sini.
        </p>
      </header>
      <MitraTabs />
      <div className="mt-6">{children}</div>
    </div>
  );
}
