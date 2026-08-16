"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/format";

const TABS = [
  { href: "/akun", label: "Ringkasan" },
  { href: "/akun/booking", label: "Booking" },
  { href: "/akun/jobs", label: "Kebutuhan Saya" },
  { href: "/akun/favorit", label: "Favorit" },
  { href: "/akun/notifikasi", label: "Notifikasi" },
];

export default function AccountTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu akun" className="-mx-4 overflow-x-auto px-4 scroll-thin">
      <div className="flex w-max gap-1 rounded-xl border border-line bg-surface p-1">
        {TABS.map((tab) => {
          const active =
            tab.href === "/akun" ? pathname === "/akun" : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary font-semibold text-[#0b1220]"
                  : "text-muted hover:bg-card hover:text-ink"
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
