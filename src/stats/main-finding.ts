import type { Session } from '../session.ts'
import { sayFinding, type Said } from './say.ts'

/**
 * The one thing to put on a report for a whole session. A habit always wins. Otherwise it's whatever
 * came up in the most reps, with the newest rep breaking a tie.
 */
export function mainFinding(session: Session): { said: Said; reps: number; index: number } {
  const all = session.reps.map((_, index) => ({ said: sayFinding(session, index), index }))
  const same = (s: Said) => (s.pad ? `${s.pad.pad} ${s.pad.side}` : s.workOn)
  const count = (s: Said) => all.filter((x) => same(x.said) === same(s)).length
  const best = [...all].sort(
    (a, b) =>
      Number(b.said.habit) - Number(a.said.habit) || count(b.said) - count(a.said) || b.index - a.index,
  )[0]!
  return { ...best, reps: count(best.said) }
}
