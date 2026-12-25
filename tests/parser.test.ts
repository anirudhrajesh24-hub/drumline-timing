import { describe, expect, it } from 'vitest'
import { createParser } from '../src/serial/protocol.ts'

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
})
