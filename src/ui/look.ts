import { COLORS, SITE_NAME, type Colors } from '../my-line.ts'

const rules = (c: Colors) =>
  Object.entries(c)
    .map(([name, value]) => `--${name}: ${value};`)
    .join(' ')

/** CSS can't read a TypeScript file, so turn the colors into variables before the first paint. */
export function applyLook() {
  const style = document.createElement('style')
  style.textContent = `
    :root { color-scheme: light; ${rules(COLORS.light)} }
    @media screen and (prefers-color-scheme: dark) {
      :root { color-scheme: dark; ${rules(COLORS.dark)} }
    }`
  document.head.append(style)
  document.title = SITE_NAME
}
