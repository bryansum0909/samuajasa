"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/format";

const TABS = [
  { href: "/mitra", label: "Ringkasan" },
  { href: "/mitra/booking", label: "Booking" },
  { href: "/mitra/jobs", label: "Job Tersedia" },
  { href: "/mitra/pendapatan", label: "Pendapatan" },
  { href: "/mitra/profil", label: "Profil" },
];

/** Navigasi tab dashboard mitra (scroll horizontal di mobile). */
export default function MitraTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu dashboard mitra" className="scroll-thin -mx-4 overflow-x-auto px-4">
      <div className="flex w-max gap-2">
        {TABS.map((tab) => {
          const active =
            tab.href === "/mitra" ? pathname === "/mitra" : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex h-10 items-center whitespace-nowrap rounded-xl px-4 text-sm transition-colors",
                active
                  ? "bg-primary font-semibold text-[#0b1220]"
                  : "border border-line bg-card font-medium text-muted hover:border-primary/40 hover:text-ink"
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
