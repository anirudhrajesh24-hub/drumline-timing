import { mean } from '../stats/stats.ts'
import { ticks, useWidth } from './charts.ts'
import { oneDecimal } from './names.ts'

const ROW = 92
const TOP = 8

/** Every rep as a dot, so you can see how much the two sessions overlap. */
export function CompareChart({ before, after }: { before: number[]; after: number[] }) {
  const { ref, width } = useWidth()
  const rows = [
    { name: 'Before', gaps: before },
    { name: 'After', gaps: after },
  ].filter((r) => r.gaps.length)
  if (!rows.length) return null
  const scale = ticks(Math.max(...before, ...after), 5)
  const left = 78
  const x = (ms: number) => left + (ms / scale.at(-1)!) * (width - left - 24)
  const bottom = TOP + rows.length * ROW

  return (
    <figure className="chart">
      <figcaption>
        <h2>Section gap of each rep</h2>
        <p className="readout">Each dot is one rep. Further left is tighter.</p>
      </figcaption>
      <div ref={ref}>
        <svg
          width={width}
          height={bottom + 30}
          role="img"
          aria-label={rows
            .map(
              (r) =>
                `${r.name}: average ${oneDecimal(mean(r.gaps))} ms, reps ${r.gaps.map(oneDecimal).join(', ')}`,
            )
            .join('. ')}
        >
          {scale.map((t) => (
            <g key={t}>
              <line className="grid" x1={x(t)} x2={x(t)} y1={TOP} y2={bottom} />
              <text className="tick" x={x(t)} y={bottom + 20} textAnchor="middle">
                {t}
              </text>
            </g>
          ))}
          {rows.map((r, i) => {
            const y = TOP + (i + 0.5) * ROW + 10
            return (
              <g key={r.name}>
                <text className="row-name" x={0} y={y + 6}>
                  {r.name}
                </text>
                {r.gaps.map((g, n) => (
                  <circle key={n} className="point faint" cx={x(g)} cy={y} r={7} />
                ))}
                <line className="average" x1={x(mean(r.gaps))} x2={x(mean(r.gaps))} y1={y - 22} y2={y + 22} />
                <text className="row-name" x={x(mean(r.gaps))} y={y - 29} textAnchor="middle">
                  {oneDecimal(mean(r.gaps))} ms
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <p className="key">Tall line: the average of that session’s reps.</p>
    </figure>
  )
}
