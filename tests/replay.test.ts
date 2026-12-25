import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Hit } from '../src/serial/protocol.ts'
import { simulate } from '../src/sim/sim.ts'
import { cues, noteHits, play } from '../src/sound/replay.ts'

const hit = (pad: number, timeMs: number): Hit => ({ pad, timeMs, peak: 500 })

describe('replay timing', () => {
  it('starts at zero, in time order', () => {
    expect(cues([hit(2, 1010), hit(1, 1000)], 1).map((c) => [c.hit.pad, c.atMs])).toEqual([
      [1, 0],
      [2, 10],
    ])
  })
  it('stretches the gaps at quarter speed', () => {
    expect(cues([hit(1, 1000), hit(2, 1010)], 0.25)[1]!.atMs).toBe(40)
  })
  it('leaves missed pads out of a single note', () => {
    expect(noteHits({ times: [5, null, 9] }).map((h) => h.pad)).toEqual([1, 3])
  })
})

describe('playing', () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: [
        'setInterval',
        'clearInterval',
        'performance',
        'requestAnimationFrame',
        'cancelAnimationFrame',
      ],
    })
    vi.stubGlobal('requestAnimationFrame', () => 0)
    vi.stubGlobal('cancelAnimationFrame', () => {})
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })
  it('reports every hit once, then ends once', () => {
    const [onHit, onEnd] = [vi.fn(), vi.fn()]
    const hits = simulate({ notes: 8 })
    play(hits, { pads: 5, onHit, onEnd })
    vi.advanceTimersByTime(5000)
    expect(onHit.mock.calls.map(([h]) => h)).toEqual(hits)
    expect(onEnd).toHaveBeenCalledTimes(1)
  })
  it('goes quiet when stopped', () => {
    const [onHit, onEnd] = [vi.fn(), vi.fn()]
    const stop = play(simulate({ notes: 8 }), { pads: 5, onHit, onEnd })
    vi.advanceTimersByTime(300)
    stop()
    const soFar = onHit.mock.calls.length
    vi.advanceTimersByTime(5000)
    expect(onHit).toHaveBeenCalledTimes(soFar)
    expect(onEnd).not.toHaveBeenCalled()
  })
})
