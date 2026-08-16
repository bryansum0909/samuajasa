import Link from "next/link";
import type { Category } from "@/lib/types";
import Badge from "./ui/Badge";
import Button from "./ui/Button";

/** Grid kategori jasa. Kategori aktif pertama (Listrik) mendapat prominence terbesar. */
export default function CategoryGrid({ categories }: { categories: Category[] }) {
  const sorted = [...categories].sort((a, b) => a.sort - b.sort);
  const [first, ...rest] = sorted;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {first && (
        <Link
          href={`/services/${first.slug}`}
          className="col-span-2 row-span-2 flex flex-col justify-between rounded-2xl border border-primary/40 bg-gradient-to-br from-primary/15 via-card to-card p-5 transition-colors hover:border-primary sm:col-span-2"
        >
          <div>
            <span className="text-4xl" aria-hidden>{first.icon}</span>
            <h3 className="mt-3 text-xl font-bold">Jasa {first.name}</h3>
            <p className="mt-1.5 text-sm text-muted">{first.description}</p>
          </div>
          <Button variant="primary" size="sm" className="mt-4 w-fit pointer-events-none">
            Lihat Jasa →
          </Button>
        </Link>
      )}
      {rest.map((c) => (
        <Link
          key={c.id}
          href={`/services/${c.slug}`}
          className="flex flex-col items-start gap-2 rounded-2xl border border-line bg-card p-4 transition-colors hover:border-primary/40"
        >
          <span className="text-2xl" aria-hidden>{c.icon}</span>
          <span className="text-sm font-semibold leading-tight">{c.name}</span>
          {!c.active && <Badge variant="muted">Segera</Badge>}
        </Link>
      ))}
    </div>
  );
}
