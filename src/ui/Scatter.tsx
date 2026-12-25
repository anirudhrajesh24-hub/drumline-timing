import { WORDS } from '../my-line.ts'
import { ticks, useWidth } from './charts.ts'

const HEIGHT = 340
const PAD = { left: 74, right: 16, top: 12, bottom: 50 }

/** One dot per rep: the instructor's score against the measured gap. */
export function Scatter({ gaps, scores }: { gaps: number[]; scores: number[] }) {
  const { ref, width } = useWidth()
  if (!gaps.length) return null
  const scale = ticks(Math.max(...gaps))
  const x = (ms: number) => PAD.left + (ms / scale.at(-1)!) * (width - PAD.left - PAD.right)
  const y = (score: number) => PAD.top + ((10.5 - score) / 10) * (HEIGHT - PAD.top - PAD.bottom)
  return (
    <figure className="chart">
      <figcaption>
        <h2>Score against section gap</h2>
        <p className="readout">Dots that fall from left to right mean the two agree.</p>
      </figcaption>
      <div ref={ref}>
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={gaps.map((g, i) => `${g.toFixed(1)} ms scored ${scores[i]}`).join('. ')}
        >
          {[1, 4, 7, 10].map((s) => (
            <g key={s}>
              <line className="grid" x1={PAD.left} x2={width - PAD.right} y1={y(s)} y2={y(s)} />
              <text className="tick" x={PAD.left - 8} y={y(s) + 5} textAnchor="end">
                {s === 1 ? `${WORDS.messy} 1` : s === 10 ? `${WORDS.tight} 10` : s}
              </text>
            </g>
          ))}
          {scale.map((t) => (
            <text key={t} className="tick" x={x(t)} y={HEIGHT - 28} textAnchor="middle">
              {t}
            </text>
          ))}
          <text className="tick" x={(PAD.left + width) / 2} y={HEIGHT - 6} textAnchor="middle">
            Section gap, ms
          </text>
          {gaps.map((g, i) => (
            <circle key={i} className="point" cx={x(g)} cy={y(scores[i]!)} r={6} />
          ))}
        </svg>
      </div>
    </figure>
  )
}
