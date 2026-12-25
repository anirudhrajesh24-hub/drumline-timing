import { ticks, useWidth } from './charts.ts'

const HEIGHT = 240
const PAD = { left: 40, right: 12, top: 14, bottom: 48 }
const BIN = 0.25

/** How far apart the two sensors were on each hit. A perfect system is one bar at zero. */
export function Histogram({ values }: { values: number[] }) {
  const { ref, width } = useWidth()
  if (!values.length) return null
  // Always show at least 2 ms each way, so a tight result looks tight.
  const reach = Math.max(2, Math.ceil(Math.max(...values.map(Math.abs))))
  const bins = Array<number>((2 * reach) / BIN + 1).fill(0)
  for (const v of values) bins[Math.round((v + reach) / BIN)]!++
  const scale = ticks(Math.max(...bins), 3).filter(Number.isInteger)
  const x = (ms: number) => PAD.left + ((ms + reach) / (2 * reach)) * (width - PAD.left - PAD.right)
  const y = (n: number) => PAD.top + (1 - n / scale.at(-1)!) * (HEIGHT - PAD.top - PAD.bottom)
  const slot = x(BIN) - x(0)
  const step = Math.ceil(reach / 4)
  const marks = Array.from(
    { length: 2 * Math.floor(reach / step) + 1 },
    (_, i) => (i - Math.floor(reach / step)) * step,
  )
  const inside = values.filter((v) => Math.abs(v) <= 1).length
  return (
    <figure className="chart narrow">
      <figcaption>
        <h2>Difference between the two sensors</h2>
      </figcaption>
      <div ref={ref}>
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`${inside} of ${values.length} pairs were within 1 ms.`}
        >
          <rect className="band" x={x(-1)} width={x(1) - x(-1)} y={PAD.top} height={y(0) - PAD.top} />
          {scale.map((t) => (
            <g key={t}>
              <line className="grid" x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} />
              <text className="tick" x={PAD.left - 6} y={y(t) + 5} textAnchor="end">
                {t}
              </text>
            </g>
          ))}
          {bins.map((n, i) => (
            <rect
              key={i}
              className="column"
              x={x(i * BIN - reach) - Math.max(1, slot - 2) / 2}
              width={Math.min(24, Math.max(1, slot - 2))}
              y={y(n)}
              height={y(0) - y(n)}
            />
          ))}
          {marks.map((m) => (
            <text key={m} className="tick" x={x(m)} y={HEIGHT - 28} textAnchor="middle">
              {m > 0 ? `+${m}` : m}
            </text>
          ))}
          <text className="tick" x={(PAD.left + width) / 2} y={HEIGHT - 6} textAnchor="middle">
            ms
          </text>
        </svg>
      </div>
      <p className="key">Shaded: within 1 ms. The height of a bar is how many hits.</p>
    </figure>
  )
}
