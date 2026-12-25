import { expect, test } from '@playwright/test'

test('opens on a simulated rep that plays', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('pad 4 played')
  await expect(page.getByText('Simulated', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Play the rep' }).click()
  await expect(page.locator('.pad-line .lit').first()).toBeAttached()
  await page.getByRole('button', { name: 'Stop' }).click()
  await expect(page.getByRole('button', { name: 'Play the rep' })).toBeVisible()
})

test('records a simulated rep and shows its result', async ({ page }) => {
  await page.goto('/#/record')
  await page.getByRole('radio', { name: 'Clean' }).check()
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.getByRole('status')).toContainText('hits')
  await expect(page).toHaveURL(/results/, { timeout: 9000 })
  await expect(page.locator('.counts')).toContainText('Notes32')
})

test('the fix it loop counts up to a habit', async ({ page }) => {
  await page.goto('/')
  for (const rep of [2, 3]) {
    await page.getByRole('button', { name: 'Run it again' }).click()
    await expect(page.getByRole('img', { name: `${rep} of 3 reps in a row` })).toBeVisible({ timeout: 9000 })
  }
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pad 4 is consistently early')
})

test('a bar can be reached, moved along, played from the keyboard', async ({ page }) => {
  await page.goto('/')
  const first = page.getByRole('button', { name: /^Note 1,/ })
  await first.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('button', { name: /^Note 2,/ })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('.pad-line .lit').first()).toBeAttached()
})

test('a triplet rep is called triplets, not sixteenths', async ({ page }) => {
  await page.goto('/#/record')
  await page.getByLabel('Notes per beat').selectOption('3')
  await expect(page.getByLabel('Exercise name')).toHaveValue('Triplets')
  await page.getByLabel('Tempo').fill('240')
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page).toHaveURL(/results/)
  await expect(page.getByText('Triplets at 240')).toBeVisible()
  await page.goto('/#/record')
  await page.getByLabel('Notes per beat').selectOption('2')
  await expect(page.getByRole('combobox', { name: 'Exercise' })).toHaveValue('Eighths')
})
