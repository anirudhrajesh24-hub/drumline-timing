import { describe, expect, it } from 'vitest'
import { newRep, type Setup } from '../src/session.ts'
import { seeded, simulate } from '../src/sim/sim.ts'
import { readRep } from '../src/stats/read-rep.ts'
import { packRep, unpackRep } from '../src/store/share.ts'
import { DamagedData } from '../src/store/validate.ts'

const setup: Setup = { exercise: 'Named after a person', bpm: 92.5, notesPerBeat: 4, pads: 5 }
const rep = newRep(simulate({ bpm: 92.5, offsets: [0, 0, 0, -18, 0] }))
const packed = packRep(rep, setup, true)

describe('share link', () => {
  it('opens as the same rep', () => {
    const s = unpackRep(packed)
    expect(s).toMatchObject({ simulated: true, setup: { bpm: 92.5, notesPerBeat: 4, pads: 5 } })
    const [a, b] = [readRep(rep, setup), readRep(s.reps[0]!, s.setup)]
    expect(b.sectionGap).toBeCloseTo(a.sectionGap!, 1)
    expect(b.finding.text).toBe(a.finding.text)
  })
  it('never carries the exercise name', () => {
    expect(unpackRep(packed).setup.exercise).toBe('Shared rep')
  })
  it('fits in a text message link', () => expect(packed.length).toBeLessThan(1000))
  it('refuses a link that was cut off, changed or made up', () => {
    const changed = packed.slice(0, 40) + (packed[40] === 'A' ? 'B' : 'A') + packed.slice(41)
    for (const bad of ['', 'x', packed.slice(0, -4), changed, '<script>', '%00', 'A'.repeat(20_000)])
      expect(() => unpackRep(bad)).toThrow(DamagedData)
  })
  it('never crashes any other way on random links', () => {
    const rand = seeded(1)
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
    for (let i = 0; i < 3000; i++) {
      const text = Array.from(
        { length: 1 + Math.floor(rand() * 60) },
        () => letters[Math.floor(rand() * 64)],
      ).join('')
      try {
        unpackRep(text)
      } catch (error) {
        expect(error).toBeInstanceOf(DamagedData)
      }
    }
  })
})
