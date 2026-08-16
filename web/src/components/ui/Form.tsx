import { cn } from "@/lib/format";
import type { ComponentProps, ReactNode } from "react";

const base =
  "w-full bg-surface border border-line rounded-xl text-ink placeholder:text-muted/70 " +
  "focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition-colors";

export function Input({ className, ...rest }: ComponentProps<"input">) {
  return <input className={cn(base, "h-11 px-3.5 text-sm", className)} {...rest} />;
}

export function Textarea({ className, ...rest }: ComponentProps<"textarea">) {
  return <textarea className={cn(base, "min-h-28 p-3.5 text-sm", className)} {...rest} />;
}

export function Select({ className, children, ...rest }: ComponentProps<"select">) {
  return (
    <select className={cn(base, "h-11 px-3 text-sm appearance-none", className)} {...rest}>
      {children}
    </select>
  );
}

export function Field({
  label,
  hint,
  error,
  required,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">
        {label}
        {required && <span className="text-danger"> *</span>}
      </span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}

export function FormError({ error }: { error?: string | null }) {
  if (!error) return null;
  return (
    <p className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
      {error}
    </p>
  );
}
