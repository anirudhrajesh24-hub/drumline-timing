import { expect, test } from '@playwright/test'

test('the main path works with no internet after one visit', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
    // Ready means installed. Wait until it's also the one answering.
    if (!navigator.serviceWorker.controller)
      await new Promise((r) =>
        navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }),
      )
  })
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('pad 4 played')
  await page.getByRole('button', { name: 'Play the rep' }).click()
  await expect(page.locator('.pad-line .lit').first()).toBeAttached()

  await page.getByRole('link', { name: 'Record', exact: true }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page).toHaveURL(/results/, { timeout: 9000 })
  await page.getByRole('button', { name: 'Save session' }).click()
  await expect(page.getByText('Saved', { exact: true })).toBeVisible()
  await page.reload()
  await page.getByRole('link', { name: 'Season' }).click()
  await expect(page.getByRole('button', { name: 'Open' })).toHaveCount(1)
  // The font came from storage too, so it still looks right.
  expect(await page.evaluate(() => document.fonts.check('700 20px "Atkinson Hyperlegible"'))).toBe(true)
})
