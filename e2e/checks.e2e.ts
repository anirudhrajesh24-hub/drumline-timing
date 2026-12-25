import { expect, test } from '@playwright/test'

test('a browser without serial still offers the simulator, CSV', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'serial', { value: undefined }))
  await page.goto('/#/connect')
  await expect(page.getByText('This browser can’t read the Arduino')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Use the simulator' })).toBeEnabled()
  await expect(page.getByRole('button', { name: 'Open a CSV' })).toBeEnabled()
})

test('a practice hardware test is saved, marked simulated', async ({ page }) => {
  await page.goto('/#/tests')
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.getByRole('heading', { name: 'Difference between the two sensors' })).toBeVisible({
    timeout: 15_000,
  })
  await expect(page.locator('.result .simulated').first()).toBeVisible()
  await page.reload()
  await expect(page.getByText('Every run so far (1)')).toBeVisible()
})

const HIDDEN = /\d ms|gap/i // anything that would give the number away

test('the ear test hides every number until 20 reps are scored', async ({ page }) => {
  test.setTimeout(90_000)
  await page.goto('/#/ear')
  await page.getByLabel('Tempo').fill('240')
  await page.getByRole('button', { name: 'Start a new ear test' }).click()
  for (let rep = 1; rep <= 20; rep++) {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Rep ${rep} of 20`)
    await page.getByRole('button', { name: 'Start' }).click()
    // Each made-up rep ends by itself. Pressing Stop would race it at this tempo.
    await expect(page.getByRole('heading', { name: 'How clean was that?' })).toBeVisible()
    await expect(page.locator('main')).not.toContainText(HIDDEN)
    await page.getByRole('button', { name: String((rep % 10) + 1), exact: true }).click()
  }
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/agree|disagree/)
  await expect(page.getByText(/95% interval/)).toBeVisible()
  await expect(page.getByText('from 20 reps')).toBeVisible()
})

test('an ear test rep can be stopped early, then scored', async ({ page }) => {
  await page.goto('/#/ear')
  await page.getByLabel('Tempo').fill('40') // slow, so there are seconds left when Stop is pressed
  await page.getByRole('button', { name: 'Start a new ear test' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.getByRole('status')).toContainText(/[1-9]\d* hits/)
  await page.getByRole('button', { name: 'Stop' }).click()
  await expect(page.locator('main')).not.toContainText(HIDDEN)
  await page.getByRole('button', { name: '7', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rep 2 of 20')
})
