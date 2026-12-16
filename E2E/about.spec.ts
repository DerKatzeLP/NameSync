import { expect, test } from '@playwright/test'

test('zeigt Version und Build-Datum auf der About-Ansicht', async ({ page }) => {
  await page.goto('/')
  const aboutLink = page.getByRole('link', { name: 'Über NameSync' })
  await expect(aboutLink.locator('.pi-info-circle')).toBeVisible()
  await expect(aboutLink).toHaveText('')
  await aboutLink.click()
  await expect(page).toHaveURL(/\/ueber$/)
  await expect(page.getByRole('heading', { name: 'Über NameSync' })).toBeVisible()
  await expect(page.getByText('0.0.0-e2e', { exact: true })).toBeVisible()

  const date = page.locator('time')
  await expect(date).toHaveAttribute('datetime', '2026-01-15T12:30:45.000Z')
  await expect(date).toContainText('13:30:45')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Über NameSync' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('link', { name: 'Neue Runde' })).toBeVisible()
})
