import { expect, test } from '@playwright/test'

test('Stop stays put while the hit count grows', async ({ page }) => {
  await page.goto('/#/record')
  await page.getByRole('button', { name: 'Start' }).click()
  const stop = page.getByRole('button', { name: 'Stop' })
  const early = await stop.boundingBox()
  // Three digits is the widest the count gets, so this covers every width before it.
  await expect(page.getByRole('status')).toContainText(/1\d\d hits/)
  expect(await stop.boundingBox()).toEqual(early)
})
