import { describe, expect, it } from 'vitest'
import { newRep, newSession, type Setup } from '../src/session.ts'
import { PRESETS, simulate, type SimOptions } from '../src/sim/sim.ts'
import { isFast } from '../src/stats/read-rep.ts'
import { sayFinding } from '../src/stats/say.ts'

const setup: Setup = { exercise: 'Test', bpm: 120, notesPerBeat: 4, pads: 5 }
const session = (...reps: Partial<SimOptions>[]) =>
  newSession(
    { ...setup, pads: reps[0]?.pads ?? 5 },
    true,
    reps.map((o, i) => newRep(simulate({ seed: i + 1, ...o }))),
  )

describe('what the screen says', () => {
  it('asks for two more reps after naming a pad once', () => {
    const said = sayFinding(session(PRESETS.pad4Early), 0)
    expect(said.headline).toMatch(/^In this rep, pad 4 played about \d+ ms early\.$/)
    expect(said.detail).toBe('Play it 2 more times to see if this is a habit.')
    expect(said).toMatchObject({ pad: { pad: 4, side: 'early' }, streak: 1, habit: false })
  })
  it('says "consistently" only on the third rep in a row', () => {
    const s = session(PRESETS.pad4Early, PRESETS.pad4Early, PRESETS.pad4Early)
    expect(sayFinding(s, 1).detail).toBe('Play it 1 more time to see if this is a habit.')
    expect(sayFinding(s, 1).headline).not.toContain('consistently')
    expect(sayFinding(s, 2)).toMatchObject({ streak: 3, habit: true })
    expect(sayFinding(s, 2).headline).toContain('Pad 4 is consistently early')
  })
  it('starts the count again after a rep where the pad was fine', () => {
    const s = session(PRESETS.pad4Early, PRESETS.pad4Early, PRESETS.clean, PRESETS.pad4Early)
    expect(sayFinding(s, 3)).toMatchObject({ streak: 1, habit: false })
  })
  it('never blames anyone with 2 pads', () => {
    const said = sayFinding(session({ pads: 2, offsets: [0, -20] }), 0)
    expect(said.headline).toMatch(/^Pad 2 usually lands first, by about (19|20|21) ms\.$/)
    expect(said.detail).toContain('can’t tell which one')
    expect(said.pad).toBeNull()
  })
  it('does not call a rep clean just because nothing stands out', () => {
    expect(sayFinding(session(PRESETS.clean), 0).detail).toContain('doesn’t mean it’s clean')
  })
})

it('flags tempos where notes sit closer than 94 ms', () => {
  expect(isFast({ ...setup, bpm: 160 })).toBe(true) // 93.75 ms
  expect(isFast({ ...setup, bpm: 159 })).toBe(false) // 94.3 ms
})
