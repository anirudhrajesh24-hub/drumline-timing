import { describe, expect, it } from 'vitest'
import { createParser } from '../src/serial/protocol.ts'
import { simulate, toLine } from '../src/sim/sim.ts'

describe('serial', () => {
  it('reads a good line', () => {
    expect(createParser().parse('4,18234512,611')).toEqual({ pad: 4, timeMs: 18234.512, peak: 611 })
  })
  it('rejects bad lines', () => {
    const p = createParser()
    for (const line of ['junk', '7,100,500', '1,100', '1,-5,500', '1,100,1024'])
      expect(p.parse(line)).toBeNull()
    expect(p.badLines).toBe(5)
  })
  it('skips status lines without counting them as bad', () => {
    const p = createParser()
    expect(p.parse('# ready pads=5')).toBeNull()
    expect(p.parse('  ')).toBeNull()
    expect(p.badLines).toBe(0)
  })
  it('survives bad lines, status lines and the clock wrap', () => {
    const p = createParser()
    const got = ['# ready', '1,4294967000,500', 'junk', '9,5,5', '2,704,500', '1,300,480'].map((l) =>
      p.parse(l),
    )
    expect(p.badLines).toBe(2)
    expect(got[4]!.timeMs - got[1]!.timeMs).toBeCloseTo(1, 6)
    expect(got[5]!.timeMs - got[1]!.timeMs).toBeCloseTo(0.596, 6) // arrived out of order
  })
  it('round trips the simulator', () => {
    const p = createParser()
    const hits = simulate()
    hits.forEach((h) => expect(p.parse(toLine(h))!.timeMs).toBeCloseTo(h.timeMs, 2))
  })
})
