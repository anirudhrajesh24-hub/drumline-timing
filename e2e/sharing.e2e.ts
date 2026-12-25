import { expect, test } from '@playwright/test'

test('a share link opens the same result, still marked simulated', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  const headline = await page.getByRole('heading', { level: 1 }).textContent()
  await page.getByRole('button', { name: 'Share this rep' }).click()
  const link = await page.getByRole('textbox').inputValue()
  const phone = await context.newPage()
  await phone.goto(link)
  await expect(phone.getByRole('heading', { level: 1 })).toHaveText(headline!)
  await expect(phone.getByText('Simulated', { exact: true })).toBeVisible()
  await phone.goto(link.slice(0, -20))
  await expect(phone.getByRole('heading', { level: 1 })).toHaveText('This link is broken.')
})

test('band room view shows only what matters, Esc leaves', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Band room view' }).click()
  await expect(page.locator('.band-room .gap-number')).toBeVisible()
  await expect(page.getByRole('navigation')).toHaveCount(0)
  await expect(page.getByText('Simulated', { exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/results/)
})

test('the report fits one printed page', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Rehearsal report' }).click()
  await expect(page.getByRole('heading', { name: 'What to work on' })).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.top')).toBeHidden()
  await expect(page.locator('.report .simulated')).toBeVisible()
  const pdf = await page.pdf({
    format: 'Letter',
    margin: { top: '0.5in', bottom: '0.5in', left: '0.5in', right: '0.5in' },
  })
  expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(1)
})
