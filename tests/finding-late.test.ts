import { describe, expect, it } from 'vitest'
import { PRESETS } from '../src/sim/sim.ts'
import { share } from './helpers.ts'

describe('falling apart, over 200 seeds', () => {
  it('finds a late spread', () =>
    expect(share(PRESETS.fallsApart, (f) => f.kind === 'late')).toBeGreaterThanOrEqual(0.9))
})
