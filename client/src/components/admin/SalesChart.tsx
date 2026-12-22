// client/src/components/admin/SalesChart.tsx
// Daily revenue as bars (plain SVG, no chart library). Screen readers get the numbers as a table.
import { formatPrice } from '@/lib/formatPrice';

interface SalesChartProps {
  daily: { date: string; revenue: number; orders: number }[];
}

const dayLabel = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });

export function SalesChart({ daily }: SalesChartProps) {
  const max = Math.max(...daily.map((d) => d.revenue), 1);
  const W = 720;
  const H = 200;
  const gap = daily.length > 40 ? 1 : 3;
  const barW = W / daily.length - gap;
  const labelEvery = Math.ceil(daily.length / 8);

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H + 24}`}
        className="h-auto w-full"
        role="img"
        aria-label="Revenue per day"
      >
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line
            key={f}
            x1={0}
            x2={W}
            y1={H - f * H}
            y2={H - f * H}
            className="stroke-line"
            strokeDasharray="2 4"
          />
        ))}
        {daily.map((d, i) => {
          const h = Math.max((d.revenue / max) * H, d.revenue > 0 ? 2 : 0);
          const x = i * (barW + gap);
          return (
            <g key={d.date}>
              <rect x={x} y={H - h} width={barW} height={h} className="fill-bronze">
                <title>{`${dayLabel(d.date)}: ${formatPrice(d.revenue)} · ${d.orders} orders`}</title>
              </rect>
              {i % labelEvery === 0 && (
                <text
                  x={i === 0 ? x : x + barW / 2}
                  y={H + 16}
                  textAnchor={i === 0 ? 'start' : 'middle'}
                  className="fill-muted font-mono text-[10px]"
                >
                  {dayLabel(d.date)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-1 text-xs text-muted">
        Highest day: {formatPrice(max === 1 ? 0 : max)}
      </figcaption>
      <table className="sr-only">
        <caption>Revenue per day</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Revenue</th>
            <th scope="col">Orders</th>
          </tr>
        </thead>
        <tbody>
          {daily.map((d) => (
            <tr key={d.date}>
              <td>{dayLabel(d.date)}</td>
              <td>{formatPrice(d.revenue)}</td>
              <td>{d.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
