import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const screens = [
  'results',
  'record',
  'connect',
  'season',
  'compare',
  'tests',
  'ear',
  'how',
  'band',
  'report',
  'shared',
]

for (const colorScheme of ['light', 'dark'] as const)
  for (const screen of screens)
    test(`${screen} passes accessibility checks in ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme })
      await page.goto(`/#/${screen}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([])
      // Nothing should make the page scroll sideways.
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(0)
    })
