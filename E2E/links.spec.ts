import { expect, test } from '@playwright/test'

test('teilt eine Auswahl, schützt den lokalen Stand und öffnet den Vergleichslink', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Neue Runde' }).click()
  await page.getByRole('radio', { name: 'Männlich' }).check()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('button', { name: 'Keiner' }).click()
  await page.getByRole('checkbox', { name: 'Y', exact: true }).check()
  await page.getByRole('checkbox', { name: 'Z', exact: true }).check()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('button', { name: 'Runde starten' }).click()
  await page.getByRole('link', { name: 'Ergebnisse' }).click()
  await page.getByText('Yannick', { exact: true }).click()
  await page.getByRole('button', { name: 'Mag ich', exact: true }).click()
  const original = await page.getByRole('textbox', { name: 'Auswahl teilen' }).inputValue()
  const selectionUrl = new URL(original)
  expect(selectionUrl.pathname).toBe('/link')
  await page.goto(`/${selectionUrl.hash}`)
  await expect(page).toHaveURL(original)
  await page.getByRole('button', { name: 'Getrennte Kopie bearbeiten' }).click()
  await page.getByText('Yannick', { exact: true }).click()
  await page.getByRole('button', { name: 'Mag ich nicht', exact: true }).click()
  const changed = await page.getByRole('textbox', { name: 'Auswahl teilen' }).inputValue()
  expect(changed).not.toBe(original)

  await page.getByRole('link', { name: 'NameSync', exact: true }).click()
  await page.getByRole('link', { name: 'Auswahlen vergleichen' }).click()
  await page.getByRole('button', { name: 'Meine Auswahl verwenden' }).click()
  await expect(page.getByRole('textbox', { name: 'Link für Person 1' })).toHaveValue(original)
  await page.getByRole('textbox', { name: 'Link für Person 2' }).fill(changed)
  await page.getByRole('button', { name: 'Auswahlen vergleichen' }).click()
  const conflict = page.getByRole('listitem').getByText('Ja/Nein-Konflikt', { exact: true })
  await expect(conflict).toBeVisible()
  const comparison = await page.getByRole('textbox', { name: 'Vergleich teilen' }).inputValue()
  expect(new URL(comparison).pathname).toBe('/vergleich')
  await page.goto(comparison)
  await page.reload()
  await expect(conflict).toBeVisible()

  const rows = page.getByRole('listitem')
  await expect(rows).toHaveCount(2)
  await page.setViewportSize({ width: 390, height: 820 })
  const mobileFirst = (await rows.nth(0).boundingBox())!
  const mobileSecond = (await rows.nth(1).boundingBox())!
  expect(mobileFirst.x).toBeCloseTo(mobileSecond.x)
  expect(mobileSecond.y).toBeGreaterThan(mobileFirst.y)

  await page.setViewportSize({ width: 1024, height: 820 })
  const desktopFirst = (await rows.nth(0).boundingBox())!
  const desktopSecond = (await rows.nth(1).boundingBox())!
  expect(desktopFirst.y).toBeCloseTo(desktopSecond.y)
  expect(desktopSecond.x).toBeGreaterThan(desktopFirst.x + desktopFirst.width)

  await page.getByRole('combobox', { name: 'Vergleich filtern' }).selectOption('same')
  await expect(page.getByText('Keine Namen gefunden.')).toBeVisible()
})
