import { expect, test } from '@playwright/test'

test('filtert, bewertet, setzt fort und löscht mit Countdown', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await page.getByRole('link', { name: 'Neue Runde' }).click()
  await expect(page.getByRole('radio', { name: 'Männlich', exact: true })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'Weiblich', exact: true })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'Unisex', exact: true })).toHaveCount(0)
  const next = page.getByRole('button', { name: 'Weiter' })
  await expect(next).toBeDisabled()
  await page.getByRole('radio', { name: 'Männlich' }).check()
  await next.click()
  await page.getByRole('button', { name: 'Keiner', exact: true }).click()
  await next.click()
  await expect(
    page.getByRole('checkbox', { name: 'Kurz', exact: true }),
  ).toHaveAccessibleDescription(/2–4 Buchstaben.*1–2 Silben.*Mia/)
  await expect(
    page.getByRole('checkbox', { name: 'Mittel', exact: true }),
  ).toHaveAccessibleDescription(/5–7 Buchstaben.*2–3 Silben.*Lukas/)
  await expect(
    page.getByRole('checkbox', { name: 'Lang', exact: true }),
  ).toHaveAccessibleDescription(/Ab 8 Buchstaben.*3–4 Silben.*Alexander/)
  await expect(
    page.getByText('Für den Filter zählt nur die Buchstabenanzahl.', { exact: false }),
  ).toHaveCSS('font-style', 'italic')
  await expect(page.getByRole('button', { name: 'Runde starten' })).toBeDisabled()
  await page.getByRole('button', { name: 'Zurück' }).click()
  await page.getByRole('checkbox', { name: 'Y', exact: true }).check()
  await next.click()
  await page.getByRole('button', { name: 'Runde starten' }).click()
  await expect(page.getByText('Yannick', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Mag ich', exact: true }).click()
  await expect(page.getByText('Bewertet:', { exact: true })).toBeVisible()
  await expect(
    page.locator('dl').filter({ has: page.getByText('Bewertet:', { exact: true }) }),
  ).toContainText('1')
  await expect(
    page.locator('dl').filter({ has: page.getByText('Offen:', { exact: true }) }),
  ).toContainText('0')

  await page.reload()
  await expect(page).toHaveURL(/\/runde$/)
  await expect(page.getByText('Bewertet:', { exact: true })).toBeVisible()
  await expect(page.getByText('Offen:', { exact: true })).toBeVisible()
  await expect(
    page.locator('dl').filter({ has: page.getByText('Bewertet:', { exact: true }) }),
  ).toContainText('1')
  await expect(
    page.locator('dl').filter({ has: page.getByText('Offen:', { exact: true }) }),
  ).toContainText('0')
  await page.getByRole('link', { name: 'Ergebnisse' }).click()
  await page.getByRole('searchbox', { name: 'Name suchen' }).fill('xyz')
  await expect(page.getByText('Keine Namen gefunden.')).toBeVisible()
  await page.getByRole('searchbox', { name: 'Name suchen' }).fill('Yan')
  await page.getByText('Yannick', { exact: true }).click()
  await page.getByRole('button', { name: 'Unentschieden' }).click()
  await expect(page.getByText('Bewertet:', { exact: true })).toBeVisible()
  await expect(page.getByText('Offen:', { exact: true })).toBeVisible()
  await expect(
    page.locator('dl').filter({ has: page.getByText('Bewertet:', { exact: true }) }),
  ).toContainText('0')
  await expect(
    page.locator('dl').filter({ has: page.getByText('Offen:', { exact: true }) }),
  ).toContainText('1')

  await page.getByRole('button', { name: 'Einstellungen' }).click()
  await page.getByRole('button', { name: 'Auswahl zurücksetzen' }).click()
  const remove = page.getByRole('button', { name: /^Löschen/ })
  await expect(remove).toBeDisabled()
  await page.clock.fastForward(10_100)
  await expect(remove).toBeEnabled()
  await remove.click()
  await page.reload()
  await expect(page.getByRole('link', { name: 'Auswahl fortsetzen' })).toHaveCount(0)
  await page.goto('/ergebnisse')
  await expect(page).toHaveURL(/\/$/)
})

test('filtert zusätzliche Jungennamen aus der vollständigen Liste', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Neue Runde' }).click()
  await page.getByRole('radio', { name: 'Männlich', exact: true }).check()
  await page.getByRole('radio', { name: 'Alle Namen', exact: true }).check()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('button', { name: 'Keiner', exact: true }).click()
  await page.getByRole('checkbox', { name: 'Z', exact: true }).check()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('checkbox', { name: 'Mittel', exact: true }).uncheck()
  await page.getByRole('checkbox', { name: 'Lang', exact: true }).uncheck()
  await expect(page.getByText('1 passende Namen')).toBeVisible()
  await page.getByRole('button', { name: 'Runde starten' }).click()
  await expect(page.getByText('Zeno', { exact: true })).toBeVisible()
})
