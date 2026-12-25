import { WORDS } from '../my-line.ts'
import type { Session } from '../session.ts'
import { SETTINGS as S } from '../settings.ts'
import { readRep } from './read-rep.ts'
import { isHabit } from './stats.ts'

export interface Said {
  headline: string
  detail: string
  workOn: string // for the instructor's report
  pad: { pad: number; side: 'early' | 'late' } | null
  streak: number // reps in a row with the same pad off the same way
  habit: boolean
}

const ms = (x: number) => `${Math.round(Math.abs(x))} ms`

/** Turns one rep, plus the reps before it, into the sentences on the screen. */
export function sayFinding(session: Session, index: number): Said {
  const { setup, reps } = session
  const rep = readRep(reps[index]!, setup)
  const { finding } = rep
  const base = { pad: null, streak: 0, habit: false }

  if (finding.kind === 'empty')
    return {
      ...base,
      headline: finding.text,
      detail: 'It takes at least 8 notes.',
      workOn: 'Record a longer rep.',
    }
  if (finding.kind === 'missing')
    return {
      ...base,
      headline: finding.text,
      detail: 'The timing numbers can’t be trusted until every pad is picked up.',
      workOn: 'Check the sensors, then record again.',
    }
  if (finding.kind === 'pad') {
    // NaN means that rep had no average for this pad, which breaks the streak.
    const averages = reps
      .slice(0, index + 1)
      .map((r) => readRep(r, setup).pads.find((p) => p.pad === finding.pad)?.average ?? NaN)
    const side = finding.average < 0 ? 'early' : 'late'
    const sameWay = (x: number) => (side === 'early' ? x <= -S.nameGapMs : x >= S.nameGapMs)
    const streak = averages.length - 1 - averages.findLastIndex((x) => !sameWay(x))
    const habit = isHabit(averages)
    const left = S.habitReps - streak
    const pad = { pad: finding.pad, side } as const
    if (habit)
      return {
        headline: `Pad ${finding.pad} is consistently ${side}, about ${ms(finding.average)}.`,
        detail: `Same pad, same way, ${streak} reps in a row. Fix this first.`,
        workOn: `Pad ${finding.pad} plays ${side} of the line on every rep. Slow it down and line that pad up first.`,
        pad,
        streak,
        habit,
      }
    return {
      headline: finding.text,
      detail: `Play it ${left} more ${left === 1 ? 'time' : 'times'} to see if this is a habit.`,
      workOn: `Watch pad ${finding.pad}. It was ${side} in this rep, but it takes ${S.habitReps} reps in a row to call it a habit.`,
      pad,
      streak,
      habit,
    }
  }
  const two = setup.pads === 2 && rep.pairGap !== null
  const cannotTell = 'With 2 pads, the system can’t tell which one is off.'
  if (finding.kind === 'late')
    return {
      ...base,
      headline: finding.text,
      detail: two ? cannotTell : `The end of the rep is ${WORDS.messier} than the start.`,
      workOn: 'Loop the last few counts by themselves, then play the whole thing again.',
    }
  if (two)
    return {
      ...base,
      headline: `Pad ${rep.pairGap! < 0 ? 2 : 1} usually lands first, by about ${ms(rep.pairGap!)}.`,
      detail: cannotTell,
      workOn: 'Add a third pad to find out who is off.',
    }
  return {
    ...base,
    headline: finding.text,
    detail: `That doesn’t mean it’s ${WORDS.tight}. Go by the section gap.`,
    workOn: 'No one pad to fix. Work on bringing the section gap down together.',
  }
}
