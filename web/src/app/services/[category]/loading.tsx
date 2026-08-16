/** Skeleton loading untuk listing teknisi per kategori. */
export default function LoadingCategory() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="h-8 w-72 max-w-full animate-pulse rounded-lg bg-card" />
      <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded bg-card" />

      <div className="mt-5 flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-8 w-36 animate-pulse rounded-full bg-card" />
        ))}
      </div>

      <div className="mt-7 border-t border-line pt-6">
        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-10 w-32 shrink-0 animate-pulse rounded-xl bg-card" />
          ))}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl border border-line bg-card"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
