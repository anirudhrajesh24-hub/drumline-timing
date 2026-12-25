import { describe, expect, it } from 'vitest'
import { COLORS, EXERCISES } from '../src/my-line.ts'

/** WCAG contrast ratio between two #rrggbb colors. */
function contrast(a: string, b: string): number {
  const light = (hex: string) => {
    const [r, g, bl] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as [number, number, number]
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

describe.each(Object.entries(COLORS))('%s colors', (_, c) => {
  it('text is easy to read', () => {
    for (const text of [c.ink, c.soft]) expect(contrast(text, c.page)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(c.accent, c.page)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(c.onAccent, c.accent)).toBeGreaterThanOrEqual(4.5)
  })
  it('the number on a pad is easy to read', () => {
    expect(contrast(c.chalk, c.rubber)).toBeGreaterThanOrEqual(4.5)
  })
  it('the accent stands out from ordinary marks by brightness, not only by hue', () => {
    expect(contrast(c.mark, c.page)).toBeGreaterThanOrEqual(3)
    expect(contrast(c.mark, c.accent)).toBeGreaterThanOrEqual(1.8)
  })
})

it('every exercise has a name and numbers that make sense', () => {
  expect(new Set(EXERCISES.map((e) => e.name)).size).toBe(EXERCISES.length)
  for (const e of EXERCISES) {
    expect(e.bpm).toBeGreaterThan(0)
    expect(e.notesPerBeat).toBeGreaterThan(0)
    expect(e.notes).toBeGreaterThanOrEqual(16) // fewer and we can't tell if the end falls apart
  }
})
