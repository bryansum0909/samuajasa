import type { Service } from "@/lib/types";
import { priceLabel } from "@/lib/format";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

/** Daftar layanan & harga teknisi — tiap baris dengan tombol Pesan. */
export default function ServiceList({
  services,
  technicianSlug,
}: {
  services: Service[];
  technicianSlug: string;
}) {
  return (
    <div className="space-y-3">
      {services.map((s) => (
        <Card key={s.id} hover className="flex items-center gap-4 p-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold sm:text-base">{s.name}</p>
            {s.description && (
              <p className="mt-0.5 line-clamp-1 text-xs text-muted">{s.description}</p>
            )}
            <p className="mt-1 text-sm font-medium text-primary">
              {priceLabel(s.priceModel, s.price, s.unit)}
            </p>
          </div>
          <Button
            size="sm"
            href={`/booking/new?teknisi=${encodeURIComponent(technicianSlug)}&service=${encodeURIComponent(s.id)}`}
            className="shrink-0"
          >
            Pesan
          </Button>
        </Card>
      ))}
    </div>
  );
}
