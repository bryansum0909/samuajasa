import { cn } from "@/lib/format";
import type { ReactNode } from "react";

export default function Card({
  className,
  children,
  hover = false,
}: {
  className?: string;
  children: ReactNode;
  hover?: boolean;
}) {
  return (
    <div
      className={cn(
        "bg-card border border-line rounded-2xl",
        hover && "transition-colors hover:border-primary/40",
        className
      )}
    >
      {children}
    </div>
  );
}
