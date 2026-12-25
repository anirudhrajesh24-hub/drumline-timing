import type { Hit } from '../serial/protocol.ts'

/** Small seeded random generator (mulberry32), so every test repeats exactly. */
export function seeded(seed: number): () => number {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface SimOptions {
  pads: number
  notes: number
  bpm: number
  notesPerBeat: number
  sdMs: number // messiness of each player
  offsets: number[] // steady early (-) or late (+) per pad, in ms
  fadeFrom: number | null // note number where the rep starts to fall apart
  fadePerNote: number // extra messiness added on each note after that
  missChance: number
  seed: number
}
export const DEFAULTS: SimOptions = {
  pads: 5,
  notes: 32,
  bpm: 120,
  notesPerBeat: 4,
  sdMs: 3,
  offsets: [],
  fadeFrom: null,
  fadePerNote: 1.1,
  missChance: 0,
  seed: 1,
}
export const PRESETS: Record<'clean' | 'pad4Early' | 'fallsApart' | 'missed', Partial<SimOptions>> = {
  clean: {},
  pad4Early: { offsets: [0, 0, 0, -18, 0] },
  fallsApart: { fadeFrom: 21 },
  missed: { missChance: 0.03 },
}

export function simulate(options: Partial<SimOptions> = {}): Hit[] {
  const o = { ...DEFAULTS, ...options }
  const rand = seeded(o.seed)
  const normal = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand())
  const spacing = 60000 / o.bpm / o.notesPerBeat
  const hits: Hit[] = []
  for (let n = 0; n < o.notes; n++) {
    const late = o.fadeFrom === null ? 0 : Math.max(0, n + 1 - o.fadeFrom)
    for (let p = 0; p < o.pads; p++) {
      const wobble = normal() * (o.sdMs + late * o.fadePerNote)
      const lost = rand() < o.missChance
      const peak = 300 + Math.floor(rand() * 400)
      if (!lost) hits.push({ pad: p + 1, timeMs: 1000 + n * spacing + (o.offsets[p] ?? 0) + wobble, peak })
    }
  }
  return hits.sort((a, b) => a.timeMs - b.timeMs)
}

/** The exact text the Arduino would send. */
export const toLine = (h: Hit) => `${h.pad},${Math.round(h.timeMs * 1000) % 2 ** 32},${h.peak}`
