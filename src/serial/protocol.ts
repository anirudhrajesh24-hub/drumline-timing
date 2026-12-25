export interface Hit {
  pad: number
  timeMs: number
  peak: number
}

const WRAP = 2 ** 32 // the Arduino clock is a 32-bit count of microseconds

/** Turns serial lines into hits. Keeps one running clock, so make a new one per connection. */
export function createParser() {
  let last: number | null = null // last raw clock value
  let total = 0 // unwrapped microseconds
  let badLines = 0
  return {
    get badLines() {
      return badLines
    },
    parse(line: string): Hit | null {
      const s = line.trim()
      if (s === '' || s.startsWith('#')) return null // status line, not a hit
      const m = /^([1-6]),(\d{1,10}),(\d{1,4})$/.exec(s)
      const raw = m ? Number(m[2]) : NaN
      if (!m || raw >= WRAP || Number(m[3]) > 1023) {
        badLines++
        return null
      }
      if (last === null) total = raw
      else {
        // Signed shortest step. Handles the wrap AND hits that arrive slightly out of order.
        let step = (raw - last) % WRAP
        if (step > WRAP / 2) step -= WRAP
        if (step < -WRAP / 2) step += WRAP
        total += step
      }
      last = raw
      return { pad: Number(m[1]), timeMs: total / 1000, peak: Number(m[3]) }
    },
  }
}
