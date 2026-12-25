export interface Hit {
  pad: number
  timeMs: number
  peak: number
}

/** Turns serial lines into hits. */
export function createParser() {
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
      if (!m || Number(m[3]) > 1023) {
        badLines++
        return null
      }
      return { pad: Number(m[1]), timeMs: raw / 1000, peak: Number(m[3]) }
    },
  }
}
