import { expect, test, type Page } from '@playwright/test'
import { fakeArduino, type Uno } from './fake-arduino.ts'

const uno = (page: Page, work: (u: Uno) => void) => page.evaluate(`(${work.toString()})(window.uno)`)

test.beforeEach(async ({ page }) => {
  await fakeArduino(page)
  await page.goto('/#/connect')
  await page.getByRole('button', { name: 'Connect', exact: true }).click()
  await expect(page.getByText('Connected', { exact: true })).toBeVisible()
})

test('tap test lights the pad that was hit, then sensitivity goes to the Arduino', async ({ page }) => {
  await uno(page, (u) => u.say('3,1000,512\n'))
  await expect(page.locator('[data-pad="3"].lit')).toBeAttached()
  await expect(page.getByText('Last hit 512')).toBeVisible()
  await page.getByLabel('Pad 2 sensitivity').fill('50')
  await expect.poll(() => page.evaluate('window.uno.sent')).toEqual(['T2:141'])
})

test('records a real rep that is not marked simulated', async ({ page }) => {
  await page.goto('/#/record')
  await page.getByRole('button', { name: 'Start' }).click()
  await uno(page, (u) => u.play(16, 2))
  await expect(page.getByRole('status')).toHaveText('80 hits')
  await page.getByRole('button', { name: 'Stop' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('pad 2 played about')
  await expect(page.getByText('Simulated', { exact: true })).toHaveCount(0)
})

test('unplugging throws the rep out, then plugging in works again', async ({ page }) => {
  await page.goto('/#/record')
  await page.getByRole('button', { name: 'Start' }).click()
  await uno(page, (u) => u.play(4, 2))
  await uno(page, (u) => u.unplug())
  await expect(page.getByRole('status')).toContainText('thrown out')
  await expect(page.getByRole('button', { name: 'Start' })).toBeDisabled()
  await uno(page, (u) => u.plugIn())
  await expect(page.getByRole('button', { name: 'Start' })).toBeEnabled()
})

test('says so when no hits come in', async ({ page }) => {
  await page.goto('/#/record')
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: 'Stop' }).click()
  await expect(page.getByRole('status')).toContainText('No hits came in')
})
