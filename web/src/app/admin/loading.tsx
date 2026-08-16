export default function Loading() {
  return (
    <div className="space-y-5" aria-busy>
      <div className="h-8 w-44 animate-pulse rounded-xl bg-card" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-27 animate-pulse rounded-2xl border border-line bg-card" />
        ))}
      </div>
      <div className="h-56 animate-pulse rounded-2xl border border-line bg-card" />
    </div>
  );
}
