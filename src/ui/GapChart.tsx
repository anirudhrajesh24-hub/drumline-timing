import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { RepResult } from '../stats/read-rep.ts'
import { median, noteGap } from '../stats/stats.ts'
import { ticks, useWidth } from './charts.ts'
import { WrittenNotes } from './WrittenNotes.tsx'

const HEIGHT = 290
const PAD = { left: 34, right: 4, top: 26, bottom: 74 }

interface Props {
  result: RepResult
  notesPerBeat: number
  onPlay: (note: number) => void
}

/** One bar per note: how long from the first pad to the last. */
export function GapChart({ result, notesPerBeat, onPlay }: Props) {
  const { ref, width } = useWidth()
  const [active, setActive] = useState<number | null>(null)
  const notes = result.notes.map((n) => ({ gap: noteGap(n), short: n.times.includes(null), times: n.times }))
  const gaps = notes.map((n) => n.gap).filter((g) => g !== null)
  if (!gaps.length) return null

  const scale = ticks(Math.max(...gaps))
  const top = scale.at(-1)!
  const inner = width - PAD.left - PAD.right
  const slot = inner / notes.length
  const bar = Math.min(16, Math.max(2, slot * 0.62))
  const y = (ms: number) => PAD.top + (1 - ms / top) * (HEIGHT - PAD.top - PAD.bottom)
  const middle = median(gaps)
  const lateFrom = result.finding.kind === 'late' ? notes.length - (notes.length >> 2) : Infinity
  // Number the first note of each beat, or skip some beats when there isn't room.
  const every = [1, 2, 4, 8, 16].map((n) => n * notesPerBeat).find((n) => n * slot >= 28) ?? notes.length

  const move = (e: KeyboardEvent) => {
    const from = active ?? 0
    const to = { ArrowRight: from + 1, ArrowLeft: from - 1, Home: 0, End: notes.length - 1 }[e.key]
    if (to !== undefined) {
      e.preventDefault()
      const next = Math.max(0, Math.min(notes.length - 1, to))
      setActive(next)
      const bars = e.currentTarget.querySelectorAll<SVGGElement>('[role="button"]')
      bars[next]?.focus()
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onPlay(from)
    }
  }
  // Bars get thin on a phone, so the whole column counts, whichever bar is nearest.
  const nearest = (e: PointerEvent<SVGSVGElement>) => {
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left - PAD.left
    return Math.max(0, Math.min(notes.length - 1, Math.floor(x / slot)))
  }

  return (
    <figure className="chart">
      <figcaption>
        <h2>Gap on each note</h2>
        <p className="readout" aria-live="polite">
          {active === null ? 'Tap a bar to hear that note slowed down.' : describe(notes[active]!, active)}
        </p>
      </figcaption>
      <div ref={ref}>
        <svg
          width={width}
          height={HEIGHT}
          role="group"
          aria-label={`Gap on each of ${notes.length} notes. Middle value ${middle.toFixed(1)} ms.`}
          onKeyDown={move}
          onPointerMove={(e) => setActive(nearest(e))}
          onPointerLeave={() => setActive(null)}
          onClick={(e) => {
            // A click from the keyboard or a screen reader has no position. Those use the bar itself.
            if (e.detail > 0) onPlay(nearest(e as unknown as PointerEvent<SVGSVGElement>))
            else if (active !== null) onPlay(active)
          }}
        >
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
          {notes.map((n, i) => {
            const x = PAD.left + i * slot + (slot - bar) / 2
            const height = n.gap === null ? 0 : Math.max(1, y(0) - y(n.gap))
            const name = n.gap === null ? 'too few hits' : `${n.gap.toFixed(1)} ms`
            return (
              <g
                key={i}
                role="button"
                tabIndex={i === (active ?? 0) ? 0 : -1}
                aria-label={`Note ${i + 1}, ${name}${n.short ? ', a pad missed' : ''}. Play it slowly.`}
                className={`bar${i >= lateFrom ? ' loud' : ''}${i === active ? ' active' : ''}`}
                onFocus={() => setActive(i)}
              >
                <rect
                  className="slot"
                  x={PAD.left + i * slot}
                  y={PAD.top}
                  width={slot}
                  height={y(0) - PAD.top}
                />
                <rect className="gap" x={x} y={y(0) - height} width={bar} height={height} />
                {n.short && (
                  <path className="miss" d={cross(x + bar / 2, y(0) - height - 9, Math.min(4, bar / 2))} />
                )}
                {i % every === 0 && (
                  <text className="tick" x={PAD.left + (i + 0.5) * slot} y={HEIGHT - 10} textAnchor="middle">
                    {i + 1}
                  </text>
                )}
              </g>
            )
          })}
          <WrittenNotes
            count={notes.length}
            perBeat={notesPerBeat}
            left={PAD.left}
            slot={slot}
            top={y(0) + 12}
          />
          <line className="middle" x1={PAD.left} x2={width - PAD.right} y1={y(middle)} y2={y(middle)} />
          {lateFrom < Infinity && (
            <text className="note-label" x={width - PAD.right} y={12} textAnchor="end">
              Last quarter
            </text>
          )}
        </svg>
      </div>
      <p className="key">
        Dashed line: the middle note, {middle.toFixed(1)} ms.
        {notes.some((n) => n.short) && ' × means a pad missed that note.'}
      </p>
    </figure>
  )
}

function describe(n: { gap: number | null; times: (number | null)[] }, i: number): string {
  if (n.gap === null) return `Note ${i + 1}: not enough hits to measure`
  const played = n.times.flatMap((t, p) => (t === null ? [] : [{ t, pad: p + 1 }])).sort((a, b) => a.t - b.t)
  return `Note ${i + 1}: ${n.gap.toFixed(1)} ms. Pad ${played[0]!.pad} first, pad ${played.at(-1)!.pad} last.`
}

const cross = (x: number, y: number, r: number) =>
  `M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`
