import { cn, inisial } from "@/lib/format";

const sizes = {
  sm: "size-9 text-xs",
  md: "size-12 text-sm",
  lg: "size-16 text-lg",
  xl: "size-24 text-2xl",
};

/** Avatar inisial berwarna (tanpa foto asli — data demo). */
export default function Avatar({
  name,
  color = "#facc15",
  size = "md",
  className,
}: {
  name: string;
  color?: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-2xl font-bold text-[#0b1220]",
        sizes[size],
        className
      )}
      style={{ backgroundColor: color }}
    >
      {inisial(name)}
    </span>
  );
}
