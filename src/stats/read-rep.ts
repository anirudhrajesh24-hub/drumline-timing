import { groupHits, noteSpacing, type Note } from '../notes/group.ts'
import type { Rep, Setup } from '../session.ts'
import { SETTINGS as S } from '../settings.ts'
import { analyzeRep, median } from './stats.ts'

function work(rep: Rep, setup: Setup) {
  const grouped = groupHits(rep.hits, setup.pads, noteSpacing(setup.bpm, setup.notesPerBeat))
  return { ...analyzeRep(grouped), ...grouped, pairGap: pairGap(grouped.notes) }
}
export type RepResult = ReturnType<typeof work>

/** The resampling takes a few milliseconds, so each rep is only worked out once. */
const done = new WeakMap<Rep, RepResult>()
export function readRep(rep: Rep, setup: Setup): RepResult {
  const result = done.get(rep) ?? work(rep, setup)
  done.set(rep, result)
  return result
}

/** With 2 pads there is no "rest of the line", only pad 2 minus pad 1. Null for bigger sections. */
function pairGap(notes: Note[]): number | null {
  const gaps = notes.flatMap(({ times: [a, b, ...rest] }) =>
    rest.length || a == null || b == null ? [] : [b - a],
  )
  return gaps.length ? median(gaps) : null
}

export const isFast = (setup: Setup) => noteSpacing(setup.bpm, setup.notesPerBeat) < S.fastNoteMs
