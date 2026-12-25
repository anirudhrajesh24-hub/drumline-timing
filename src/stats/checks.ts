import { groupHits, noteSpacing } from '../notes/group.ts'
import type { Hit } from '../serial/protocol.ts'
import { median } from './stats.ts'

export const STROKES = 100
export const MISS_TEMPOS = [100, 140, 180]
export const TARGETS = { within1: 95, found: 98 } // percent
const PAIR_MS = 20 // two sensors on one pad can't honestly be further apart than this

/** Two sensors on ONE pad. Anything between them is the system's own error. */
export function samePad(hits: Hit[], a: number, b: number) {
  const of = (pad: number) =>
    hits
      .filter((h) => h.pad === pad)
      .map((h) => h.timeMs)
      .sort((x, y) => x - y)
  const [first, second] = [of(a), of(b)]
  const differences: number[] = []
  let j = 0
  for (const t of first) {
    while (j < second.length && second[j]! < t - PAIR_MS) j++
    if (j < second.length && second[j]! <= t + PAIR_MS) differences.push(second[j++]! - t)
  }
  // A hit only one sensor caught is a failure too, so it counts against the percentage.
  const strikes = first.length + second.length - differences.length
  const close = differences.filter((d) => Math.abs(d) <= 1).length
  const percent = strikes ? (100 * close) / strikes : 0
  return {
    strikes,
    unpaired: strikes - differences.length,
    differences,
    medianError: differences.length ? median(differences.map(Math.abs)) : null,
    percent,
    enough: strikes >= STROKES,
    passed: strikes >= STROKES && percent >= TARGETS.within1,
  }
}

/** Hit pad A beside pad B. Pad B should stay silent. */
export function bleed(hits: Hit[], struck: number, beside: number) {
  const count = (pad: number) => hits.filter((h) => h.pad === pad).length
  const enough = count(struck) >= STROKES
  return { struck: count(struck), leaked: count(beside), enough, passed: enough && count(beside) === 0 }
}

/** 100 strokes on one pad. Double triggers are counted apart, so they can't hide a miss. */
export function misses(hits: Hit[], pad: number, bpm: number, notesPerBeat: number) {
  const own = hits.filter((h) => h.pad === pad).map((h) => ({ ...h, pad: 1 }))
  const { notes, extras } = groupHits(own, 1, noteSpacing(bpm, notesPerBeat))
  return { found: notes.length, extras, passed: notes.length >= TARGETS.found && notes.length <= STROKES }
}
