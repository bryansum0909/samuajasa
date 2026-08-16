import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import AdminNav from "@/components/admin/AdminNav";

export const metadata: Metadata = {
  title: "Panel Admin",
  description: "Panel administrasi Samua Jasa — kelola teknisi, booking, layanan, dan pengaturan platform.",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/login?next=/admin");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="flex flex-col gap-6 md:flex-row md:gap-8">
        {/* Sidebar desktop */}
        <aside className="hidden w-52 shrink-0 md:block">
          <div className="sticky top-24">
            <p className="mb-3 px-3.5 text-xs font-semibold uppercase tracking-wide text-muted">
              Panel Admin
            </p>
            <AdminNav vertical />
          </div>
        </aside>

        {/* Tab horizontal mobile */}
        <div className="-mx-4 overflow-x-auto px-4 scroll-thin md:hidden">
          <AdminNav />
        </div>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
