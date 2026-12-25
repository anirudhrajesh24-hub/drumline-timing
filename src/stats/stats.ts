import type { Grouped, Note } from '../notes/group.ts'
import { seeded } from '../sim/sim.ts'
import { SETTINGS as S } from '../settings.ts'

export interface Interval {
  low: number
  high: number
}
export interface PadResult {
  pad: number
  average: number
  steadiness: number | null
  ci95: Interval
  ci99: Interval
}

export const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length
export function median(a: number[]): number {
  const s = [...a].sort((x, y) => x - y)
  const m = s.length >> 1
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2
}
/** Sample variance (divide by n - 1). */
export function variance(a: number[]): number {
  const m = mean(a)
  return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)
}
function quantile(sorted: number[], q: number): number {
  const i = q * (sorted.length - 1)
  const lo = Math.floor(i)
  return sorted[lo]! + (i - lo) * (sorted[Math.ceil(i)]! - sorted[lo]!)
}

/** First to last player on one note. Needs 2 pads. */
export function noteGap(note: Note): number | null {
  const t = note.times.filter((x) => x !== null)
  return t.length < 2 ? null : Math.max(...t) - Math.min(...t)
}

/** Each pad against the median of the OTHER pads, so a pad cannot hide its own error. */
export function noteOffsets(note: Note): (number | null)[] {
  return note.times.map((t, i) => {
    const others = note.times.filter((x, j) => x !== null && j !== i) as number[]
    return t === null || others.length < 2 ? null : t - median(others)
  })
}

/**
 * Resample whole blocks of neighbouring notes, because mistakes come in streaks.
 * Blocks wrap around the end so every note is equally likely to be picked.
 */
export function blockBootstrap<T>(data: T[], stat: (d: T[]) => number): number[] {
  const rand = seeded(S.seed)
  const n = data.length
  const out: number[] = []
  for (let r = 0; r < S.resamples; r++) {
    const pick: T[] = []
    while (pick.length < n) {
      const start = Math.floor(rand() * n)
      for (let k = 0; k < S.blockNotes && pick.length < n; k++) pick.push(data[(start + k) % n]!)
    }
    out.push(stat(pick))
  }
  return out.sort((a, b) => a - b)
}
const interval = (sorted: number[], level: number): Interval => ({
  low: quantile(sorted, (1 - level) / 2),
  high: quantile(sorted, (1 + level) / 2),
})

export function padResults(notes: Note[]): PadResult[] {
  const rows = notes.map(noteOffsets)
  const out: PadResult[] = []
  for (let p = 0; p < (notes[0]?.times.length ?? 0); p++) {
    const x = rows.map((r) => r[p] ?? null).filter((v) => v !== null)
    if (x.length < 8) continue // too few notes to say anything about this pad
    const boot = blockBootstrap(x, mean)
    out.push({
      pad: p + 1,
      average: mean(x),
      steadiness: Math.sqrt(variance(x)),
      ci95: interval(boot, 0.95),
      ci99: interval(boot, 0.99),
    })
  }
  return out
}

/** Does the end of the rep spread out compared with the first half? */
export function lateSpread(gaps: number[]) {
  if (gaps.length < 16) return null
  const first = gaps.slice(0, gaps.length >> 1)
  const last = gaps.slice(-(gaps.length >> 2))
  const a = blockBootstrap(first, median)
  const z = blockBootstrap(last, median)
  // Same seed gives matching orders, so shuffle one side before subtracting.
  const rand = seeded(S.seed + 1)
  const diff = z.map((v) => v - a[Math.floor(rand() * a.length)]!).sort((x, y) => x - y)
  const A = median(first)
  const Z = median(last)
  const ci = interval(diff, 0.95)
  return { start: A, end: Z, ci, found: Z - A >= S.nameGapMs && Z >= S.lateRatio * A && ci.low > 0 }
}

export type Finding =
  | { kind: 'empty' | 'missing' | 'clear'; text: string }
  | { kind: 'pad'; pad: number; average: number; text: string }
  | { kind: 'late'; text: string }

export function analyzeRep(g: Grouped) {
  const { notes } = g
  const pads = notes[0]?.times.length ?? 0
  const gaps = notes.map(noteGap).filter((x) => x !== null)
  const results = padResults(notes)
  const late = lateSpread(gaps)
  const expected = notes.length * pads
  const ms = (x: number) => `${Math.round(Math.abs(x))} ms`
  const worst = results
    .filter((r) => Math.abs(r.average) >= S.nameGapMs && (r.ci99.low > 0 || r.ci99.high < 0))
    .sort((a, b) => Math.abs(b.average) - Math.abs(a.average))[0]
  let finding: Finding
  if (gaps.length < 8) finding = { kind: 'empty', text: 'Not enough notes yet. Record a longer rep.' }
  else if (g.missed / expected > S.missingLimit)
    finding = { kind: 'missing', text: 'Too many missed hits. Check the sensors first.' }
  else if (worst)
    finding = {
      kind: 'pad',
      pad: worst.pad,
      average: worst.average,
      text: `In this rep, pad ${worst.pad} played about ${ms(worst.average)} ${worst.average < 0 ? 'early' : 'late'}.`,
    }
  else if (late?.found)
    finding = {
      kind: 'late',
      text: `Tight at the start, then it spreads. The gap went from ${ms(late.start)} to ${ms(late.end)}.`,
    }
  else finding = { kind: 'clear', text: 'No single problem stands out.' }
  return { sectionGap: gaps.length ? median(gaps) : null, gaps, pads: results, late, finding }
}

/** A habit is the same pad, same direction, at least 5 ms, several reps in a row. averages: newest last. */
export function isHabit(averages: number[]): boolean {
  const last = averages.slice(-S.habitReps)
  return (
    last.length === S.habitReps &&
    (last.every((x) => x <= -S.nameGapMs) || last.every((x) => x >= S.nameGapMs))
  )
}
