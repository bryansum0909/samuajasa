import type { Review } from "@/lib/types";
import { timeAgo } from "@/lib/format";
import Avatar from "./ui/Avatar";
import Card from "./ui/Card";
import Rating from "./ui/Rating";

const COLORS = ["#38bdf8", "#a78bfa", "#f472b6", "#34d399", "#fb923c", "#facc15"];

function colorFor(name: string): string {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % COLORS.length;
  return COLORS[h];
}

export default function ReviewCard({ review }: { review: Review }) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <Avatar name={review.customerName} color={colorFor(review.customerName)} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{review.customerName}</p>
          <p className="text-xs text-muted">{timeAgo(review.createdAt)}</p>
        </div>
        <Rating value={review.rating} stars />
      </div>
      {review.comment && <p className="mt-3 text-sm leading-relaxed text-ink/90">{review.comment}</p>}
      {review.serviceName && (
        <p className="mt-2.5 inline-block rounded-full bg-card2 px-2.5 py-0.5 text-xs text-muted">
          {review.serviceName}
        </p>
      )}
    </Card>
  );
}
