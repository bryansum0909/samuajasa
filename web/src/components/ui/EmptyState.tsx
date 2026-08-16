import type { ReactNode } from "react";

export default function EmptyState({
  icon = "🔍",
  title,
  desc,
  action,
}: {
  icon?: string;
  title: string;
  desc?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-14 text-center">
      <span className="mb-3 text-4xl" aria-hidden>
        {icon}
      </span>
      <h3 className="text-base font-semibold">{title}</h3>
      {desc && <p className="mt-1 max-w-sm text-sm text-muted">{desc}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
