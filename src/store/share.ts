import type { Hit } from '../serial/protocol.ts'
import { newRep, newSession, type Rep, type Session, type Setup } from '../session.ts'
import { DamagedData, readHits, readSetup } from './validate.ts'

const VERSION = 1
const MAX_HITS = 3000
const MAX_LENGTH = 16_000 // characters, far more than a normal rep needs

/**
 * One rep packed into a link, so it opens on a phone with no server. Each hit is stored as the time
 * since the hit before it, in hundredths of a millisecond, which keeps most hits to 2 or 3 bytes.
 * The exercise name is left out, because someone could have typed a person's name there.
 */
export function packRep(rep: Rep, setup: Setup, simulated: boolean): string {
  const hits = [...rep.hits].sort((a, b) => a.timeMs - b.timeMs).slice(0, MAX_HITS)
  const bytes = [VERSION, simulated ? 1 : 0, setup.pads, setup.notesPerBeat]
  number(bytes, Math.round(setup.bpm * 10))
  number(bytes, hits.length)
  let last = Math.round((hits[0]?.timeMs ?? 0) * 100)
  for (const h of hits) {
    const now = Math.round(h.timeMs * 100)
    number(bytes, (now - last) * 8 + h.pad)
    last = now
  }
  bytes.push(...checksum(bytes))
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
}

/** Anyone can edit a link, so this trusts nothing: size, checksum, then every single value. */
export function unpackRep(text: string): Session {
  if (!/^[\w-]+$/.test(text) || text.length > MAX_LENGTH) throw new DamagedData('Bad link')
  let bytes: number[]
  try {
    bytes = [...atob(text.replaceAll('-', '+').replaceAll('_', '/'))].map((c) => c.charCodeAt(0))
  } catch {
    throw new DamagedData('Bad link')
  }
  const sum = bytes.splice(-2)
  if (checksum(bytes).some((b, i) => b !== sum[i])) throw new DamagedData('Link was cut off or changed')
  let at = 0
  const byte = () => {
    const b = bytes[at++]
    if (b === undefined) throw new DamagedData('Link ends early')
    return b
  }
  const next = () => {
    let value = 0
    for (let scale = 1; scale < 2 ** 35; scale *= 128) {
      const b = byte()
      value += (b % 128) * scale
      if (b < 128) return value
    }
    throw new DamagedData('Number too long')
  }
  if (byte() !== VERSION) throw new DamagedData('Made by a different version')
  const flag = byte()
  if (flag > 1) throw new DamagedData('Bad flag')
  const setup = readSetup({ exercise: 'Shared rep', pads: byte(), notesPerBeat: byte(), bpm: next() / 10 })
  const count = next()
  if (count < 1 || count > MAX_HITS) throw new DamagedData('Bad hit count')
  const hits: Hit[] = []
  let time = 0
  for (let i = 0; i < count; i++) {
    const value = next()
    time += Math.floor(value / 8)
    hits.push({ pad: value % 8, timeMs: time / 100, peak: 500 })
  }
  if (at !== bytes.length) throw new DamagedData('Extra data')
  return newSession(setup, flag === 1, [newRep(readHits(hits, setup.pads))])
}

/** Seven bits per byte. The top bit means there's more to come. */
function number(bytes: number[], value: number) {
  while (value >= 128) {
    bytes.push((value % 128) + 128)
    value = Math.floor(value / 128)
  }
  bytes.push(value)
}

/** Catches links that a chat app cut short. It isn't a lock, because anyone could work it out again. */
function checksum(bytes: number[]): [number, number] {
  let [a, b] = [1, 0]
  for (const x of bytes) {
    a = (a + x) % 251
    b = (b + a) % 251
  }
  return [a, b]
}

export const shareLink = (rep: Rep, setup: Setup, simulated: boolean) =>
  `${location.origin}${location.pathname}#/shared?r=${packRep(rep, setup, simulated)}`
