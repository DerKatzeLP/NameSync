import { expect, test } from '@playwright/test'

test('zeigt den GitHub-Link und behält gespeicherte Modusgewichte beim Neuladen', async ({
  page,
  context,
}) => {
  const issues = 'https://github.com/DerKatzeLP/NameSync/issues'
  await context.route(issues, (route) => route.fulfill({ body: 'Issues' }))
  await page.goto('/')
  const link = page.getByRole('link', { name: 'Problem auf GitHub melden (neuer Tab)' })
  await expect(link.locator('svg')).toBeVisible()
  const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()])
  await expect(popup).toHaveURL(issues)
  await popup.close()

  const settings = page.getByRole('button', { name: 'Einstellungen' })
  await settings.click()
  const dialog = page.getByRole('dialog', { name: 'Einstellungen' })
  const arena = dialog.getByRole('slider', { name: 'Arena' })
  await arena.press('End')
  await expect(arena).toHaveValue('100')
  await expect(dialog.getByRole('slider', { name: 'Duel' })).toHaveValue('0')
  await expect(dialog.getByRole('slider', { name: 'Swipe' })).toHaveValue('0')
  await expect(dialog.getByText('Summe: 100 %')).toBeVisible()
  await dialog.getByRole('button', { name: 'Gewichte speichern' }).click()
  await expect(dialog).toBeHidden()
  await page.reload()
  await settings.click()
  await expect(arena).toHaveValue('100')
})
