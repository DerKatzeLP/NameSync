import { expect, test } from '@playwright/test'

test('wechselt nach Arena und Duel zum letzten Swipe und bewahrt bestätigte Stimmen', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0
  })
  await page.goto('/')
  await page.getByRole('link', { name: 'Neue Runde' }).click()
  await page.getByRole('radio', { name: 'Männlich' }).check()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('button', { name: 'Keiner' }).click()
  await page.getByRole('checkbox', { name: 'E', exact: true }).check()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('button', { name: 'Runde starten' }).click()

  const arena = page.getByRole('region', { name: 'Arena' })
  const tiles = arena.getByRole('region')
  const next = arena.getByRole('button', { name: 'Weiter' })
  await expect(tiles).toHaveCount(10)
  await expect(next).toBeDisabled()
  const first = tiles.first()
  await first.getByRole('button', { name: 'Ja', exact: true }).click()
  await first.getByRole('button', { name: /Bewertung wechseln/ }).click()
  await expect(first.getByRole('button', { name: /Nein/ })).toBeVisible()
  for (let i = 1; i < 10; i++)
    await tiles.nth(i).getByRole('button', { name: 'Ja', exact: true }).click()
  await expect(page.getByText('Bewertet:', { exact: true })).toBeVisible()
  await expect(page.getByText('Offen:', { exact: true })).toBeVisible()
  await expect(
    page.locator('dl').filter({ has: page.getByText('Bewertet:', { exact: true }) }),
  ).toContainText('0')
  await expect(
    page.locator('dl').filter({ has: page.getByText('Offen:', { exact: true }) }),
  ).toContainText('13')
  await expect(next).toBeEnabled()
  await next.click()

  const duel = page.getByRole('region', { name: 'Duel' })
  const winner = await duel.getByRole('button').nth(0).innerText()
  const loser = await duel.getByRole('button').nth(1).innerText()
  await duel.getByRole('button', { name: winner, exact: true }).click()
  await expect(page.getByText('Bewertet:', { exact: true })).toBeVisible()
  await expect(page.getByText('Offen:', { exact: true })).toBeVisible()
  await expect(
    page.locator('dl').filter({ has: page.getByText('Bewertet:', { exact: true }) }),
  ).toContainText('12')
  await expect(
    page.locator('dl').filter({ has: page.getByText('Offen:', { exact: true }) }),
  ).toContainText('1')
  await expect(page.getByText('Swipe', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Mag ich', exact: true }).click()
  await expect(page.getByText('Bewertet:', { exact: true })).toBeVisible()
  await expect(page.getByText('Offen:', { exact: true })).toBeVisible()
  await expect(
    page.locator('dl').filter({ has: page.getByText('Bewertet:', { exact: true }) }),
  ).toContainText('13')
  await expect(
    page.locator('dl').filter({ has: page.getByText('Offen:', { exact: true }) }),
  ).toContainText('0')

  await page.reload()
  await page.getByRole('link', { name: 'Ergebnisse' }).click()
  await expect(
    page.locator('summary').filter({ has: page.getByText(winner, { exact: true }) }),
  ).toContainText('Mag ich')
  await expect(
    page.locator('summary').filter({ has: page.getByText(loser, { exact: true }) }),
  ).toContainText('Mag ich nicht')
})
