export interface Hit {
  pad: number
  timeMs: number
  peak: number
}

/** Turns serial lines into hits. */
export function createParser() {
  return {
    parse(line: string): Hit | null {
      const s = line.trim()
      const m = /^([1-6]),(\d{1,10}),(\d{1,4})$/.exec(s)
      if (!m) return null
      return { pad: Number(m[1]), timeMs: Number(m[2]) / 1000, peak: Number(m[3]) }
    },
  }
}
