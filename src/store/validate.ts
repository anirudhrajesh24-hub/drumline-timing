import type { Hit } from '../serial/protocol.ts'
import type { Rep, Session, Setup } from '../session.ts'
import type { SavedCheck } from './store.ts'

/** Thrown when a file or link isn't something this site made, or has been changed by hand. */
export class DamagedData extends Error {}

type Loose = { [key: string]: unknown }
const need = (ok: boolean, what: string) => {
  if (!ok) throw new DamagedData(`Bad ${what}`)
}
const record = (x: unknown, what: string): Loose => {
  need(typeof x === 'object' && x !== null && !Array.isArray(x), what)
  return x as Loose
}
export const list = (x: unknown, what: string, max: number): unknown[] => {
  need(Array.isArray(x) && x.length <= max, what)
  return x as unknown[]
}
const text = (x: unknown, what: string, max = 80): string => {
  need(typeof x === 'string' && x.length > 0 && x.length <= max, what)
  return x as string
}
const num = (x: unknown, what: string, min: number, max: number): number => {
  need(typeof x === 'number' && x >= min && x <= max, what)
  return x as number
}
const whole = (x: unknown, what: string, min: number, max: number): number => {
  need(Number.isInteger(x), what)
  return num(x, what, min, max)
}
const date = (x: unknown, what: string): string => {
  const s = text(x, what)
  need(!Number.isNaN(Date.parse(s)), what)
  return new Date(s).toISOString()
}

/** Every reader below builds a fresh object, so unknown extra fields never get in. */
export function readSetup(x: unknown): Setup {
  const s = record(x, 'setup')
  return {
    exercise: text(s.exercise, 'exercise'),
    bpm: num(s.bpm, 'tempo', 20, 400),
    notesPerBeat: whole(s.notesPerBeat, 'notes per beat', 1, 12),
    pads: whole(s.pads, 'pad count', 2, 6),
  }
}
export function readHits(x: unknown, pads: number): Hit[] {
  return list(x, 'hits', 50_000).map((h) => {
    const { pad, timeMs, peak } = record(h, 'hit')
    return {
      pad: whole(pad, 'pad', 1, pads),
      timeMs: num(timeMs, 'time', -1e10, 1e10),
      peak: num(peak, 'peak', 0, 1023),
    }
  })
}
function readRepData(x: unknown, pads: number): Rep {
  const r = record(x, 'rep')
  return { id: text(r.id, 'rep id'), recordedAt: date(r.recordedAt, 'date'), hits: readHits(r.hits, pads) }
}
export function readSession(x: unknown): Session {
  const s = record(x, 'session')
  need(typeof s.simulated === 'boolean', 'simulated flag')
  const setup = readSetup(s.setup)
  const reps = list(s.reps, 'reps', 1000).map((r) => readRepData(r, setup.pads))
  need(reps.length > 0, 'reps')
  return {
    id: text(s.id, 'session id'),
    startedAt: date(s.startedAt, 'date'),
    simulated: s.simulated as boolean,
    setup,
    reps,
  }
}
export function readCheck(x: unknown): SavedCheck {
  const c = record(x, 'test')
  need(typeof c.simulated === 'boolean', 'simulated flag')
  return {
    id: text(c.id, 'test id'),
    kind: text(c.kind, 'test kind'),
    at: date(c.at, 'date'),
    simulated: c.simulated as boolean,
    data: record(c.data, 'test data'),
  }
}
