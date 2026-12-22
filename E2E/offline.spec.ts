import { expect, test } from '@playwright/test'

test('setzt eine Runde offline fort und öffnet Auswahl und Vergleich auf direkten Routen', async ({
  context,
  page,
}) => {
  await page.goto('/')
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)

  const manifest = await page.request.get('/manifest.webmanifest')
  expect(await manifest.json()).toMatchObject({ display: 'standalone', start_url: './' })

  await context.setOffline(true)
  try {
    await page.reload()
    await expect(page.getByText('Du bist offline. NameSync ist weiterhin verfügbar.')).toBeVisible()
    await page.getByRole('link', { name: 'Neue Runde' }).click()
    await page.getByRole('radio', { name: 'Männlich' }).check()
    await page.getByRole('button', { name: 'Weiter' }).click()
    await page.getByRole('button', { name: 'Keiner' }).click()
    await page.getByRole('checkbox', { name: 'Y', exact: true }).check()
    await page.getByRole('button', { name: 'Weiter' }).click()
    await page.getByRole('button', { name: 'Runde starten' }).click()
    await page.getByRole('button', { name: 'Mag ich', exact: true }).click()
    await page.reload()
    await expect(page.getByText('Bewertet:', { exact: true })).toBeVisible()
    await expect(page.getByText('Offen:', { exact: true })).toBeVisible()
    await expect(
      page.locator('dl').filter({ has: page.getByText('Bewertet:', { exact: true }) }),
    ).toContainText('1')
    await expect(
      page.locator('dl').filter({ has: page.getByText('Offen:', { exact: true }) }),
    ).toContainText('0')
    await page.getByRole('link', { name: 'Ergebnisse' }).click()
    const shared = await page.getByRole('textbox', { name: 'Auswahl teilen' }).inputValue()

    const recipient = await context.newPage()
    await recipient.goto(shared)
    await expect(recipient.getByRole('heading', { name: 'Geteilte Auswahl' })).toBeVisible()
    await recipient.getByRole('button', { name: 'Mit meiner Auswahl vergleichen' }).click()
    const comparison = await recipient
      .getByRole('textbox', { name: 'Vergleich teilen' })
      .inputValue()
    await page.goto(comparison)
    await expect(
      page.getByRole('listitem').getByText('Gemeinsamer Favorit', { exact: true }),
    ).toBeVisible()
  } finally {
    await context.setOffline(false)
  }
})
