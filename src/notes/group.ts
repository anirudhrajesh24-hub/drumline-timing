import type { Hit } from '../serial/protocol.ts'

/** One written note. times[i] is pad i+1 in ms, or null if that pad missed it. */
export interface Note {
  times: (number | null)[]
}
export interface Grouped {
  notes: Note[]
  missed: number
  extras: number
  strays: number
}

/** Expected time between notes, in ms. */
export const noteSpacing = (bpm: number, notesPerBeat: number) => 60000 / bpm / notesPerBeat

export function groupHits(hits: Hit[], pads: number, spacing: number): Grouped {
  const sorted = [...hits].sort((a, b) => a.timeMs - b.timeMs)
  const groups: { first: number; last: number; times: (number | null)[]; extras: number }[] = []
  for (const h of sorted) {
    if (h.pad < 1 || h.pad > pads) continue
    let g = groups.at(-1)
    if (!g || h.timeMs - g.last > 0.4 * spacing || h.timeMs - g.first > 0.8 * spacing) {
      g = { first: h.timeMs, last: h.timeMs, times: Array<number | null>(pads).fill(null), extras: 0 }
      groups.push(g)
    }
    g.last = h.timeMs
    if (g.times[h.pad - 1] === null) g.times[h.pad - 1] = h.timeMs
    else g.extras++
  }
  // A lone hit from one pad in a bigger section is a stray, not a note everyone else missed.
  const isNote = (g: { times: (number | null)[] }) =>
    pads < 3 || g.times.filter((t) => t !== null).length >= 2
  const real = groups.filter(isNote)
  return {
    notes: real.map((g) => ({ times: g.times })),
    missed: real.reduce((n, g) => n + g.times.filter((t) => t === null).length, 0),
    extras: real.reduce((n, g) => n + g.extras, 0),
    strays: groups.length - real.length,
  }
}
