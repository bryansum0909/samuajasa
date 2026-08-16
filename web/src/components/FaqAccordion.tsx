/** Accordion FAQ tanpa JS (details/summary) — dipakai halaman SEO. */
export default function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="space-y-3">
      {items.map((f) => (
        <details
          key={f.q}
          className="group rounded-2xl border border-line bg-card px-5 py-4 open:border-primary/40"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
            {f.q}
            <span aria-hidden className="text-muted transition-transform group-open:rotate-45">＋</span>
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
