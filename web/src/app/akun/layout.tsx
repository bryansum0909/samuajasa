import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import AccountTabs from "@/components/account/AccountTabs";

export default async function AkunLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login?next=/akun");
  if (session.role !== "customer") {
    redirect(session.role === "admin" ? "/admin" : "/mitra");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Halo, {session.name || "Customer"} 👋
      </h1>
      <p className="mt-1 text-sm text-muted">
        Kelola booking, kebutuhan, dan teknisi favorit Anda di sini.
      </p>
      <div className="mt-5">
        <AccountTabs />
      </div>
      <div className="mt-6">{children}</div>
    </div>
  );
}
