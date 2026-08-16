import type { ReactNode } from "react";

/**
 * Bar CTA menempel di bawah layar (mobile only).
 * Halaman yang memakainya perlu menambah `pb-24 md:pb-0` pada kontennya.
 */
export default function StickyCTA({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-line bg-surface/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
      {children}
    </div>
  );
}
