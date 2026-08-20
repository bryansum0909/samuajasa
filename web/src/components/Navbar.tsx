"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { logout } from "@/lib/actions";
import { cn } from "@/lib/format";
import type { SessionUser } from "@/lib/types";
import Button from "./ui/Button";

const NAV_LINKS = [
  { href: "/jasainstalasilistrikmanado", label: "Layanan Kami" },
  { href: "/services", label: "Cari Jasa" },
  { href: "/jobs", label: "Pasang Kebutuhan" },
  { href: "/darurat", label: "Darurat", accent: true },
  { href: "/blog", label: "Blog" },
];

const ROLE_DASHBOARD: Record<SessionUser["role"], { href: string; label: string }> = {
  customer: { href: "/akun", label: "Akun Saya" },
  technician: { href: "/mitra", label: "Dashboard Mitra" },
  admin: { href: "/admin", label: "Admin" },
};

export default function Navbar({ session }: { session: SessionUser | null }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const dash = session ? ROLE_DASHBOARD[session.role] : null;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight" onClick={() => setOpen(false)}>
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-base text-[#0b1220]">⚡</span>
          <span>
            Samua<span className="text-primary">Jasa</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                pathname.startsWith(l.href)
                  ? "text-primary"
                  : l.accent
                    ? "text-accent hover:bg-card"
                    : "text-muted hover:bg-card hover:text-ink"
              )}
            >
              {l.accent && <span aria-hidden>⚡ </span>}
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {session && dash ? (
            <>
              <Button href={dash.href} variant="secondary" size="sm">
                {dash.label}
              </Button>
              <form action={logout}>
                <Button type="submit" variant="ghost" size="sm">
                  Keluar
                </Button>
              </form>
            </>
          ) : (
            <>
              <Button href="/login" variant="ghost" size="sm">
                Masuk
              </Button>
              <Button href="/daftar-teknisi" variant="secondary" size="sm">
                Jadi Penyedia Jasa
              </Button>
            </>
          )}
        </div>

        <button
          className="flex size-10 items-center justify-center rounded-lg border border-line md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          aria-expanded={open}
        >
          <span aria-hidden>{open ? "✕" : "☰"}</span>
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-surface px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium",
                  l.accent ? "text-accent" : "text-ink hover:bg-card"
                )}
              >
                {l.accent && <span aria-hidden>⚡ </span>}
                {l.label}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
              {session && dash ? (
                <>
                  <Button href={dash.href} variant="primary" size="md" full>
                    {dash.label}
                  </Button>
                  <form action={logout}>
                    <Button type="submit" variant="ghost" size="md" full>
                      Keluar ({session.name.split(" ")[0]})
                    </Button>
                  </form>
                </>
              ) : (
                <>
                  <Button href="/login" variant="primary" size="md" full>
                    Masuk
                  </Button>
                  <Button href="/daftar-teknisi" variant="secondary" size="md" full>
                    Jadi Penyedia Jasa
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
