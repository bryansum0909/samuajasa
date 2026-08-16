import Link from "next/link";
import { cn } from "@/lib/format";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "wa" | "danger";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-[#0b1220] hover:bg-primary-dark font-semibold shadow-[0_4px_20px_-6px_rgba(250,204,21,0.45)]",
  secondary: "border border-line bg-card text-ink hover:border-primary/50 hover:text-primary",
  ghost: "text-muted hover:text-ink hover:bg-card",
  wa: "bg-wa text-[#06281a] hover:brightness-110 font-semibold",
  danger: "bg-danger/10 text-danger border border-danger/30 hover:bg-danger/20",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm rounded-lg gap-1.5",
  md: "h-11 px-5 text-sm rounded-xl gap-2",
  lg: "h-13 min-h-13 px-7 text-base rounded-xl gap-2",
};

type ButtonProps = {
  variant?: Variant;
  size?: Size;
  href?: string;
  full?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<"button">, "className" | "children">;

export default function Button({
  variant = "primary",
  size = "md",
  href,
  full,
  className,
  children,
  ...rest
}: ButtonProps) {
  const cls = cn(
    "inline-flex items-center justify-center whitespace-nowrap transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none",
    variants[variant],
    sizes[size],
    full && "w-full",
    className
  );
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  );
}
