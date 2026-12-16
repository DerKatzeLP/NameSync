import { expect, test } from '@playwright/test'

test('zeigt Version und Build-Datum auf der About-Ansicht', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Über NameSync' }).click()
  await expect(page.getByRole('heading', { name: 'Über NameSync' })).toBeVisible()
  await expect(page.getByText('0.0.0-e2e', { exact: true })).toBeVisible()

  const date = page.locator('time')
  await expect(date).toHaveAttribute('datetime', '2026-01-15T12:30:45.000Z')
  await expect(date).toContainText('13:30:45')
})
