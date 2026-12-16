import { expect, test } from '@playwright/test'

test('verlinkt beide Rechtstexte und zeigt ihren Entwurfsstand', async ({ page }) => {
  await page.goto('/')
  const footer = page.getByRole('navigation', { name: 'Rechtliche Hinweise' })
  await footer.getByRole('link', { name: 'Impressum' }).click()
  await expect(page).toHaveURL(/\/impressum$/)
  await expect(page.getByRole('heading', { name: 'Impressum' })).toBeVisible()
  await expect(page.getByText(/^Entwurf –/)).toBeVisible()

  await footer.getByRole('link', { name: 'Datenschutzhinweise' }).click()
  await expect(page).toHaveURL(/\/datenschutz$/)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Datenschutzhinweise' })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Lokale Auswahl und Offline-Nutzung' }),
  ).toBeVisible()
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0)
})
