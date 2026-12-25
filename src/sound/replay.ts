import type { Note } from '../notes/group.ts'
import type { Hit } from '../serial/protocol.ts'
import { click } from './clicks.ts'

export interface Cue {
  hit: Hit
  atMs: number // from the start of playback
}

/** When each hit should sound. Slowing down stretches the gaps, and the clicks stay sharp. */
export function cues(hits: Hit[], speed: number): Cue[] {
  const sorted = [...hits].sort((a, b) => a.timeMs - b.timeMs)
  const start = sorted[0]?.timeMs ?? 0
  return sorted.map((hit) => ({ hit, atMs: (hit.timeMs - start) / speed }))
}

/** One note's hits, for playing it by itself. */
export const noteHits = (note: Note): Hit[] =>
  note.times.flatMap((t, i) => (t === null ? [] : [{ pad: i + 1, timeMs: t, peak: 500 }]))

/** 10 ms is too fast to hear as separate hits, so a single note plays 12 times slower. */
export const NOTE_SPEED = 1 / 12

const LEAD_MS = 80 // a short breath before the first hit, so it isn't clipped
const AHEAD_MS = 60 // hand clicks to the sound card this early, because timers can be late

interface PlayOptions {
  speed?: number
  pads: number
  onHit: (hit: Hit) => void
  onEnd: () => void
}

/** Plays hits aloud and calls onHit as each one lands. Returns a stop function. */
export function play(hits: Hit[], { speed = 1, pads, onHit, onEnd }: PlayOptions): () => void {
  const list = cues(hits, speed)
  const start = performance.now() + LEAD_MS
  let sounded = 0
  let shown = 0
  let frame = 0
  const step = () => {
    const now = performance.now() - start
    for (; sounded < list.length && list[sounded]!.atMs <= now + AHEAD_MS; sounded++)
      click(list[sounded]!.hit.pad, pads, list[sounded]!.atMs - now)
    for (; shown < list.length && list[shown]!.atMs <= now; shown++) onHit(list[shown]!.hit)
    if (shown === list.length && now > (list.at(-1)?.atMs ?? 0) + 150) {
      stop()
      onEnd()
    }
  }
  const eachFrame = () => {
    frame = requestAnimationFrame(eachFrame)
    step()
  }
  frame = requestAnimationFrame(eachFrame)
  // Frames pause in a hidden tab. The timer keeps the rep going if someone switches windows.
  const timer = setInterval(step, 25)
  function stop() {
    cancelAnimationFrame(frame)
    clearInterval(timer)
  }
  return stop
}
