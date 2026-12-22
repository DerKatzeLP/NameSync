import { expect, test } from '@playwright/test'

test('setzt eine Testrunde fort und teilt sie als Vergleich', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Einstellungen' }).click()
  await page.getByRole('checkbox', { name: 'Testmodus' }).click()
  await expect(page.getByRole('dialog', { name: 'Einstellungen' })).toBeHidden()
  await expect(page.getByText('Testmodus aktiv', { exact: false })).toBeVisible()
  await page.getByRole('link', { name: 'Neue Runde' }).click()
  await page.getByRole('radio', { name: 'Weiblich' }).check()
  await expect(page.getByText('15 passende Namen')).toBeVisible()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('button', { name: 'Runde starten' }).click()

  const arena = page.getByRole('region', { name: 'Arena' })
  const choices = arena.getByRole('button', { name: 'Ja', exact: true })
  await expect(choices).toHaveCount(10)
  for (let i = 0; i < 10; i++) await choices.first().click()
  await arena.getByRole('button', { name: 'Weiter' }).click()
  await page.reload()
  await expect(page.getByText('Bewertet:', { exact: true })).toBeVisible()
  await expect(page.getByText('Offen:', { exact: true })).toBeVisible()
  await expect(
    page.locator('dl').filter({ has: page.getByText('Bewertet:', { exact: true }) }),
  ).toContainText('10')
  await expect(
    page.locator('dl').filter({ has: page.getByText('Offen:', { exact: true }) }),
  ).toContainText('5')
  await page.getByRole('link', { name: 'Ergebnisse' }).click()
  const link = await page.getByRole('textbox', { name: 'Auswahl teilen' }).inputValue()
  await page.goto(link)
  await page.getByRole('button', { name: 'Mit meiner Auswahl vergleichen' }).click()
  await expect(
    page.getByRole('listitem').getByText('Gemeinsamer Favorit', { exact: true }),
  ).toHaveCount(10)
})
