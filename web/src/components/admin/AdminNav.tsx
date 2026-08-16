"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/format";

const ITEMS = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/teknisi", label: "Teknisi", icon: "🧰" },
  { href: "/admin/booking", label: "Booking", icon: "📋" },
  { href: "/admin/layanan", label: "Layanan", icon: "⚡" },
  { href: "/admin/ulasan", label: "Ulasan", icon: "⭐" },
  { href: "/admin/pengaturan", label: "Pengaturan", icon: "⚙️" },
];

/** Navigasi panel admin — sidebar vertikal (desktop) atau tab horizontal (mobile). */
export default function AdminNav({ vertical = false }: { vertical?: boolean }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Menu admin"
      className={cn("flex gap-1", vertical && "flex-col")}
    >
      {ITEMS.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary/15 text-primary"
                : "text-muted hover:bg-card hover:text-ink"
            )}
          >
            <span aria-hidden>{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
