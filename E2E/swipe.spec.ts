import { expect, test } from '@playwright/test'

test('zeigt die Wischrichtung und speichert nur eine ausreichend weite Geste', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Neue Runde' }).click()
  await page.getByRole('radio', { name: 'Männlich' }).check()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('button', { name: 'Keiner' }).click()
  await page.getByRole('checkbox', { name: 'Y', exact: true }).check()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('button', { name: 'Runde starten' }).click()

  const card = page.locator('.swipe-card')
  const box = (await card.boundingBox())!
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - 28, y, { steps: 3 })
  await expect(card.getByText('Mag ich nicht', { exact: true })).toBeVisible()
  await expect(card).not.toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
  await page.mouse.up()
  await expect(card).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
  await expect(page.getByText('0 bewertet · 1 offen')).toBeVisible()

  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 90, y, { steps: 6 })
  await expect(card.getByText('Mag ich', { exact: true })).toBeVisible()
  await page.mouse.up()
  await expect(page.getByText('1 bewertet · 0 offen')).toBeVisible()
  await expect(card).toHaveCount(0)
})
