import Card from "./Card";

export default function Stat({
  label,
  value,
  sub,
  icon,
  accent = false,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon?: string;
  accent?: boolean;
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-muted">{label}</span>
        {icon && (
          <span className="text-lg" aria-hidden>
            {icon}
          </span>
        )}
      </div>
      <div className={`mt-2 text-2xl font-bold tracking-tight ${accent ? "text-primary" : ""}`}>
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-muted">{sub}</div>}
    </Card>
  );
}
