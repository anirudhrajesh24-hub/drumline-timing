import { describe, expect, it } from 'vitest'
import { createParser } from '../src/serial/protocol.ts'

describe('serial', () => {
  it('reads a good line', () => {
    expect(createParser().parse('4,18234512,611')).toEqual({ pad: 4, timeMs: 18234.512, peak: 611 })
  })
})
