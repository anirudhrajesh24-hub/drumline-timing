import { setupKey, type Session } from '../session.ts'
import { readRep } from './read-rep.ts'
import { mean, smallestRealChange } from './stats.ts'

/** Section gap of each rep. Skips reps that are too short or missing too many hits to trust. */
export const repGaps = (s: Session): number[] =>
  s.reps
    .map((r) => readRep(r, s.setup))
    .filter((r) => r.finding.kind !== 'empty' && r.finding.kind !== 'missing')
    .flatMap((r) => (r.sectionGap === null ? [] : [r.sectionGap]))

/** Sessions that can fairly be compared with this one: same exercise, tempo, pads and data source. */
export const alike = (s: Session, all: Session[]) => all.filter((x) => setupKey(x) === setupKey(s))

export interface Comparison {
  before: number
  after: number
  limit: number | null // null when there's nothing to judge normal variation by
  early: boolean
  verdict: 'improved' | 'normal' | 'wider' | 'unknown'
}

export function compare(a: Session, b: Session, all: Session[]): Comparison | null {
  const [x, y] = [repGaps(a), repGaps(b)]
  if (!x.length || !y.length || setupKey(a) !== setupKey(b)) return null
  // The formula wants one rep count. This average is exact when the two sides differ.
  const reps = 2 / (1 / x.length + 1 / y.length)
  const pool = new Map([a, b, ...alike(a, all)].map((s) => [s.id, s]))
  const real = smallestRealChange([...pool.values()].map(repGaps), reps)
  const [before, after] = [mean(x), mean(y)]
  const drop = before - after
  const verdict = !real
    ? 'unknown'
    : drop > real.change
      ? 'improved'
      : -drop > real.change
        ? 'wider'
        : 'normal'
  return { before, after, limit: real?.change ?? null, early: real?.early ?? true, verdict }
}

/**
 * The shaded band on the season chart. One band has to serve every session, so it uses the session
 * with the fewest reps, which gives the widest and most careful band.
 */
export function seasonBand(sessions: Session[]) {
  const gaps = sessions.map(repGaps).filter((g) => g.length > 0)
  if (!gaps.length) return null
  const real = smallestRealChange(gaps, Math.min(...gaps.map((g) => g.length)))
  return real && { middle: mean(gaps[0]!), change: real.change, early: real.early }
}
