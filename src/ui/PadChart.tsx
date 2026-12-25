import type { RepResult } from '../stats/read-rep.ts'
import { noteOffsets } from '../stats/stats.ts'
import { ticks, useWidth } from './charts.ts'

const ROW = 46
const TOP = 26
const RIGHT = 104 // room for the average at the end of each row

/** Every hit as a dot, early to the left and late to the right of the rest of the line. */
export function PadChart({ result, pads }: { result: RepResult; pads: number }) {
  const { ref, width } = useWidth()
  if (pads < 3) return null // needs at least two other pads to compare with
  const rows = result.notes.map(noteOffsets)
  const all = rows.flat().filter((v) => v !== null)
  if (!all.length) return null

  const scale = ticks(Math.max(...all.map(Math.abs)), 2)
  const reach = scale.at(-1)!
  const left = 56
  const x = (ms: number) => left + 8 + ((ms + reach) / (2 * reach)) * (width - left - RIGHT - 16)
  const height = TOP + pads * ROW + 30
  const named = result.finding.kind === 'pad' ? result.finding.pad : null
  const marks = [
    ...scale
      .slice(1)
      .map((t) => -t)
      .reverse(),
    ...scale,
  ].filter(
    // Only the ends and the middle fit on a phone.
    (t) => width > 460 || t === 0 || Math.abs(t) === reach,
  )

  return (
    <figure className="chart">
      <figcaption>
        <h2>Early or late, by pad</h2>
        <p className="readout">Each dot is one hit, measured against the other pads.</p>
      </figcaption>
      <div ref={ref}>
        <svg width={width} height={height} role="img" aria-label={summary(result)}>
          <text className="tick" x={x(-reach)} y={14}>
            Early
          </text>
          <text className="tick" x={x(reach)} y={14} textAnchor="end">
            Late
          </text>
          {marks.map((t) => (
            <g key={t}>
              <line className={t ? 'grid' : 'zero'} x1={x(t)} x2={x(t)} y1={TOP} y2={height - 28} />
              <text className="tick" x={x(t)} y={height - 8} textAnchor="middle">
                {t > 0 ? `+${t}` : t}
              </text>
            </g>
          ))}
          {Array.from({ length: pads }, (_, p) => {
            const mid = TOP + (p + 0.5) * ROW
            const pad = result.pads.find((r) => r.pad === p + 1)
            return (
              <g key={p} className={named === p + 1 ? 'pad-row loud' : 'pad-row'}>
                <text className="row-name" x={0} y={mid + 6}>
                  Pad {p + 1}
                </text>
                {rows.map((r, n) => {
                  const v = r[p]
                  // Dots run down the row in playing order, so a drift during the rep shows as a slant.
                  const spread = ((n + 0.5) / rows.length - 0.5) * (ROW - 16)
                  return v == null ? null : <circle key={n} cx={x(v)} cy={mid + spread} r={2.6} />
                })}
                {pad && (
                  <>
                    <path
                      className="halo"
                      d={intervalPath(x(pad.ci95.low), x(pad.ci95.high), x(pad.average), mid)}
                    />
                    <path
                      className="interval"
                      d={intervalPath(x(pad.ci95.low), x(pad.ci95.high), x(pad.average), mid)}
                    />
                    <text className="row-value" x={width} y={mid + 6} textAnchor="end">
                      {sideWords(pad.average)}
                    </text>
                  </>
                )}
              </g>
            )
          })}
        </svg>
      </div>
      <p className="key">
        Tall line: that pad’s average. Bar across it: where the true average probably is (95%).
      </p>
    </figure>
  )
}

const intervalPath = (low: number, high: number, average: number, y: number) =>
  `M${low} ${y}H${high}M${average} ${y - 15}V${y + 15}`

/** Under half a millisecond, "early" or "late" would be false detail. */
const sideWords = (ms: number) =>
  Math.abs(ms) < 0.5 ? 'even' : `${Math.abs(ms).toFixed(1)} ${ms < 0 ? 'early' : 'late'}`

const summary = (r: RepResult) =>
  'Average for each pad, in milliseconds. ' +
  r.pads.map((p) => `Pad ${p.pad}: ${sideWords(p.average)}.`).join(' ')
