import type { Session } from '../session.ts'
import { repGaps, seasonBand } from '../stats/compare.ts'
import { mean } from '../stats/stats.ts'
import { ticks, useWidth } from './charts.ts'
import { dateName, oneDecimal, plural } from './names.ts'

const HEIGHT = 330
const PAD = { left: 40, right: 26, top: 28, bottom: 34 }
const EDGE = 24 // keeps the first point's label off the axis numbers

/** Average gap for each session, oldest first. The band is what a normal day-to-day wobble looks like. */
export function SeasonChart({ sessions }: { sessions: Session[] }) {
  const { ref, width } = useWidth()
  const points = sessions
    .map((s) => ({ s, gaps: repGaps(s) }))
    .filter((p) => p.gaps.length > 0)
    .map((p) => ({ ...p, average: mean(p.gaps) }))
  if (!points.length) return null
  const band = seasonBand(sessions)

  const scale = ticks(Math.max(...points.map((p) => p.average), band ? band.middle + band.change : 0) * 1.05)
  const top = scale.at(-1)!
  const y = (ms: number) => PAD.top + (1 - Math.max(0, ms) / top) * (HEIGHT - PAD.top - PAD.bottom)
  const inner = width - PAD.left - PAD.right
  // Evenly spaced by session, not by date, so three sessions in one week don't pile up.
  const x = (i: number) =>
    PAD.left + (points.length === 1 ? inner / 2 : EDGE + (i / (points.length - 1)) * (inner - 2 * EDGE))
  const every = Math.ceil((points.length * 100) / Math.max(inner, 1))

  return (
    <figure className="chart">
      <figcaption>
        <h2>Section gap over the season</h2>
        <p className="readout">Lower is tighter. Each point is the average of that session’s reps.</p>
      </figcaption>
      <div ref={ref}>
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={points.map((p) => `${dateName(p.s.startedAt)}: ${oneDecimal(p.average)} ms`).join('. ')}
        >
          {band && (
            <>
              <rect
                className="band"
                x={PAD.left}
                width={inner}
                y={y(band.middle + band.change)}
                height={y(band.middle - band.change) - y(band.middle + band.change)}
              />
              <text
                className="note-label"
                x={width - PAD.right - 6}
                y={y(band.middle + band.change) - 7}
                textAnchor="end"
              >
                Normal variation{band.early ? ', early estimate' : ''}
              </text>
            </>
          )}
          {scale.map((t) => (
            <g key={t}>
              <line className="grid" x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} />
              <text className="tick" x={PAD.left - 6} y={y(t) + 5} textAnchor="end">
                {t}
              </text>
            </g>
          ))}
          <text className="tick" x={0} y={12}>
            ms
          </text>
          <polyline className="line" points={points.map((p, i) => `${x(i)},${y(p.average)}`).join(' ')} />
          {points.map((p, i) => (
            <g key={p.s.id}>
              <circle className="point" cx={x(i)} cy={y(p.average)} r={6}>
                <title>
                  {dateName(p.s.startedAt)}: {oneDecimal(p.average)} ms, {plural(p.gaps.length, 'rep')}
                </title>
              </circle>
              {(i === 0 || i === points.length - 1) && (
                <text className="row-name" x={x(i)} y={y(p.average) - 14} textAnchor="middle">
                  {oneDecimal(p.average)}
                </text>
              )}
              {i % every === 0 && (
                <text className="tick" x={x(i)} y={HEIGHT - 10} textAnchor="middle">
                  {new Date(p.s.startedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
      <p className="key">
        {band
          ? 'A point has to fall below the band before we call it improved.'
          : 'The band shows up once a session has 2 reps or more.'}
      </p>
    </figure>
  )
}
