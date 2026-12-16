import { expect, type Page, test } from '@playwright/test'

async function vote(page: Page, rating: 'Mag ich' | 'Mag ich nicht') {
  await page.goto('/')
  await page.getByRole('link', { name: 'Neue Runde' }).click()
  await page.getByRole('radio', { name: 'Männlich' }).check()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('button', { name: 'Keiner' }).click()
  await page.getByRole('checkbox', { name: 'Y', exact: true }).check()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('button', { name: 'Runde starten' }).click()
  await page.getByRole('button', { name: rating, exact: true }).click()
  await page.getByRole('link', { name: 'Ergebnisse' }).click()
  return page.getByRole('textbox', { name: 'Auswahl teilen' }).inputValue()
}

test('vergleicht unabhängig gespeicherte Auswahlen und ändert keinen der beiden Spielstände', async ({
  page,
  browser,
  baseURL,
}) => {
  const first = await vote(page, 'Mag ich')
  const secondContext = await browser.newContext({ baseURL })
  try {
    const secondPage = await secondContext.newPage()
    await secondPage.goto('/')
    await expect(secondPage.getByRole('link', { name: 'Auswahl fortsetzen' })).toHaveCount(0)
    const second = await vote(secondPage, 'Mag ich nicht')
    expect(second).not.toBe(first)

    await secondPage.goto(first)
    await secondPage.getByRole('button', { name: 'Mit meiner Auswahl vergleichen' }).click()
    const row = secondPage.getByRole('listitem').filter({ hasText: 'Yannick' })
    await expect(row).toContainText('Ja/Nein-Konflikt')
    const comparison = await secondPage
      .getByRole('textbox', { name: 'Vergleich teilen' })
      .inputValue()
    await page.goto(comparison)
    await expect(page.getByRole('listitem').filter({ hasText: 'Yannick' })).toContainText(
      'Ja/Nein-Konflikt',
    )

    for (const [client, original] of [
      [page, first],
      [secondPage, second],
    ] as const) {
      await client.goto('/ergebnisse')
      await expect(client.getByRole('textbox', { name: 'Auswahl teilen' })).toHaveValue(original)
    }
  } finally {
    await secondContext.close()
  }
})
