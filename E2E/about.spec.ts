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
  const panels = page.locator('main details')
  await expect(panels).toHaveCount(11)
  await expect(page.locator('main details[open]')).toHaveCount(0)
  const faq = page.getByRole('region', { name: 'Häufige Fragen' })
  const question = faq
    .locator('summary')
    .filter({ hasText: 'Wie probiere ich NameSync im Testmodus aus?' })
  const answer = faq.getByText('Der Testspielstand wird separat gespeichert.', { exact: false })
  await expect(answer).toBeHidden()
  await question.focus()
  await question.press('Enter')
  await expect(answer).toBeVisible()
  await question.press('Enter')
  await expect(answer).toBeHidden()
  for (const [title, content] of [
    ['Quellen des Namenskatalogs', page.getByRole('link', { name: 'CC BY-SA 4.0' })],
    ['Impressum', page.getByRole('heading', { name: 'Anbieter' })],
    [
      'Datenschutzhinweise',
      page.getByRole('heading', { name: 'Lokale Auswahl und Offline-Nutzung' }),
    ],
  ] as const) {
    await expect(content).toBeHidden()
    await page.locator('summary').filter({ hasText: title }).click()
    await expect(content).toBeVisible()
  }
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Über NameSync' })).toBeVisible()
  await expect(page.locator('main details[open]')).toHaveCount(0)
  await page.goBack()
  await expect(page.getByRole('link', { name: 'Neue Runde' })).toBeVisible()
})
