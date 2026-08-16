import { cn } from "@/lib/format";
import type { ReactNode } from "react";

type Variant = "verified" | "success" | "warning" | "muted" | "danger" | "primary";

const variants: Record<Variant, string> = {
  verified: "bg-sky-400/15 text-sky-300 border-sky-400/30",
  success: "bg-success/15 text-success border-success/30",
  warning: "bg-accent/15 text-accent border-accent/30",
  muted: "bg-card2 text-muted border-line",
  danger: "bg-danger/15 text-danger border-danger/30",
  primary: "bg-primary/15 text-primary border-primary/30",
};

export default function Badge({
  variant = "muted",
  className,
  children,
}: {
  variant?: Variant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
