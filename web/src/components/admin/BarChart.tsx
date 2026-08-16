// Grafik kolom sederhana (SVG murni, server-safe) untuk order per hari.

interface Day {
  date: string;
  count: number;
}

function shortDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso.slice(-5);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

export default function BarChart({ data }: { data: Day[] }) {
  const days = data.slice(-14);
  if (days.length === 0) {
    return <p className="py-6 text-center text-sm text-muted">Belum ada data order.</p>;
  }

  const barW = 22;
  const gap = 10;
  const topPad = 16;
  const chartH = 130;
  const labelH = 20;
  const width = days.length * (barW + gap) - gap;
  const height = topPad + chartH + labelH;
  const max = Math.max(...days.map((d) => d.count), 1);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full"
      role="img"
      aria-label="Grafik jumlah order per hari, 14 hari terakhir"
    >
      {days.map((d, i) => {
        const h = d.count > 0 ? Math.max((d.count / max) * chartH, 4) : 2;
        const x = i * (barW + gap);
        const y = topPad + chartH - h;
        return (
          <g key={`${d.date}-${i}`}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={h}
              rx={4}
              fill={d.count > 0 ? "var(--color-primary)" : "var(--color-line)"}
            />
            {d.count > 0 && (
              <text
                x={x + barW / 2}
                y={y - 4}
                textAnchor="middle"
                fontSize={9}
                fill="var(--color-muted)"
              >
                {d.count}
              </text>
            )}
            <text
              x={x + barW / 2}
              y={topPad + chartH + 13}
              textAnchor="middle"
              fontSize={8.5}
              fill="var(--color-muted)"
            >
              {shortDate(d.date)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
