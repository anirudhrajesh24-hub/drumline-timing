import type { Note } from '../notes/group.ts'
import { seeded } from '../sim/sim.ts'
import { SETTINGS as S } from '../settings.ts'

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
