import { expect, test } from '@playwright/test'

test('record, save, reload, compare, back up, restore', async ({ page }) => {
  const recordOne = async () => {
    await page.goto('/#/record')
    await page.getByRole('button', { name: 'Start' }).click()
    await expect(page.getByRole('status')).toContainText(/([5-9]\d|1\d\d) hits/, { timeout: 5000 })
    await page.getByRole('button', { name: 'Stop' }).click()
    await expect(page).toHaveURL(/results/)
  }
  // Two sessions of the same thing. Reloading in between starts a fresh one.
  for (const sessions of [1, 2]) {
    await page.goto('/')
    await recordOne()
    await page.getByRole('button', { name: 'Save session' }).click()
    await expect(page.getByText('Saved', { exact: true })).toBeVisible()
    await recordOne() // a saved session keeps itself up to date
    await page.reload()
    await page.goto('/#/season')
    await expect(page.getByRole('button', { name: 'Open' })).toHaveCount(sessions)
    await page.goto('about:blank')
  }
  await page.goto('/#/compare')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    /Improved|Within normal variation|Wider than normal|Not enough reps/,
  )
  await expect(page.getByText('Simulated', { exact: true })).toBeVisible()

  await page.goto('/#/season')
  await expect(page.getByRole('button', { name: 'Open' })).toHaveCount(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  const waiting = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Back up season' }).click()
  const file = await (await waiting).path()
  for (const left of [1, 0]) {
    await page.getByRole('button', { name: 'Delete' }).first().click()
    await page.getByRole('button', { name: 'Delete for good' }).click()
    await expect(page.getByRole('button', { name: 'Delete for good' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Open' })).toHaveCount(left)
  }
  await expect(page.getByRole('heading', { name: 'No sessions yet' })).toBeVisible()
  await page.locator('input[type=file]').setInputFiles(file)
  await expect(page.getByRole('status')).toHaveText('Restored 2 sessions.')
  await expect(page.getByRole('button', { name: 'Open' })).toHaveCount(2)
})

test('a damaged backup changes nothing', async ({ page }) => {
  await page.goto('/#/season')
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"half":') })
  await expect(page.getByRole('status')).toContainText('damaged')
})

test('a CSV goes out marked simulated, then comes back in', async ({ page }) => {
  await page.goto('/')
  const waiting = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export CSV' }).click()
  const download = await waiting
  expect(download.suggestedFilename()).toContain('SIMULATED')
  await page.goto('/#/connect')
  await page.locator('input[type=file]').setInputFiles(await download.path())
  await expect(page).toHaveURL(/results/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('pad 4 played')
  await expect(page.getByText('Simulated', { exact: true })).toBeVisible()
})
