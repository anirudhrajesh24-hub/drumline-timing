import { COLORS, SITE_NAME, type Colors } from '../my-line.ts'

const rules = (c: Colors) =>
  Object.entries(c)
    .map(([name, value]) => `--${name}: ${value};`)
    .join(' ')

/** One repeating tile of floor boards. Drawn here so the seams follow the colors in my-line.ts. */
function boards(c: Colors): string {
  const seams = 'M0 .5H480M0 40.5H480M0 80.5H480M130.5 0V40M390.5 40V80M250.5 80V120'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="120"><path d="${seams}" stroke="${c.boards}" fill="none"/></svg>`
  return `--boards-tile: url("data:image/svg+xml,${encodeURIComponent(svg)}");`
}

/** CSS can't read a TypeScript file, so turn the colors into variables before the first paint. */
export function applyLook() {
  const style = document.createElement('style')
  style.textContent = `
    :root { color-scheme: light; ${rules(COLORS.light)} ${boards(COLORS.light)} }
    @media screen and (prefers-color-scheme: dark) {
      :root { color-scheme: dark; ${rules(COLORS.dark)} ${boards(COLORS.dark)} }
    }`
  document.head.append(style)
  document.title = SITE_NAME
}
