import { expect, type Page, test } from '@playwright/test'

async function startRound(page: Page, letters = ['Y']) {
  await page.goto('/')
  await page.getByRole('link', { name: 'Neue Runde' }).click()
  await page.getByRole('radio', { name: 'Männlich' }).check()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('button', { name: 'Keiner' }).click()
  for (const letter of letters) {
    await page.getByRole('checkbox', { name: letter, exact: true }).check()
  }
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.getByRole('button', { name: 'Runde starten' }).click()
}

test('rückt Karte und Bewertung nur im mobilen Layout an den unteren Rand', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 820 })
  await startRound(page)

  const card = page.locator('.swipe-card')
  const vote = page.getByRole('button', { name: 'Mag ich', exact: true })
  await expect(page.getByRole('contentinfo')).toHaveCount(0)
  await expect(card).toBeInViewport()
  await expect(vote).toBeInViewport()
  const mobileVote = (await vote.boundingBox())!
  const mobileCard = (await card.boundingBox())!
  expect(mobileVote.y - mobileCard.y - mobileCard.height).toBeCloseTo(12, 0)
  expect(820 - mobileVote.y - mobileVote.height).toBeCloseTo(20, 0)

  await page.setViewportSize({ width: 800, height: 820 })
  const wideVote = (await vote.boundingBox())!
  expect(820 - wideVote.y - wideVote.height).toBeGreaterThan(80)
})

test('rückt Namen und Bewertung bei Duel nur im mobilen Layout nach unten', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 820 })
  await page.addInitScript(() => {
    Math.random = () => 0
  })
  await startRound(page, ['Y', 'Z'])

  const duel = page.getByRole('region', { name: 'Duel' })
  const name = duel.getByRole('button', { name: 'Yannick', exact: true })
  const vote = duel.getByRole('button', { name: 'Beide Nein', exact: true })
  await expect(page.getByRole('contentinfo')).toHaveCount(0)
  await expect(name).toBeInViewport()
  await expect(vote).toBeInViewport()
  const mobileName = (await name.boundingBox())!
  const mobileVote = (await vote.boundingBox())!
  expect(mobileVote.y - mobileName.y - mobileName.height).toBeCloseTo(16, 0)
  expect(820 - mobileVote.y - mobileVote.height).toBeCloseTo(20, 0)

  await page.setViewportSize({ width: 800, height: 820 })
  const wideVote = (await vote.boundingBox())!
  expect(820 - wideVote.y - wideVote.height).toBeGreaterThan(80)
})

test('zeigt die Wischrichtung und speichert nur eine ausreichend weite Geste', async ({ page }) => {
  await startRound(page)

  const yes = page.getByRole('button', { name: 'Mag ich', exact: true })
  const no = page.getByRole('button', { name: 'Mag ich nicht', exact: true })
  expect((await yes.boundingBox())!.x).toBeLessThan((await no.boundingBox())!.x)

  const card = page.locator('.swipe-card')
  const box = (await card.boundingBox())!
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 28, y, { steps: 3 })
  await expect(card.getByText('Mag ich nicht', { exact: true })).toBeVisible()
  await expect(card).not.toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
  await page.mouse.up()
  await expect(card).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
  await expect(page.getByText('Bewertet:', { exact: true })).toBeVisible()
  await expect(page.getByText('Offen:', { exact: true })).toBeVisible()
  await expect(
    page.locator('dl').filter({ has: page.getByText('Bewertet:', { exact: true }) }),
  ).toContainText('0')
  await expect(
    page.locator('dl').filter({ has: page.getByText('Offen:', { exact: true }) }),
  ).toContainText('1')

  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - 90, y, { steps: 6 })
  await expect(card.getByText('Mag ich', { exact: true })).toBeVisible()
  await page.mouse.up()
  await expect(page.getByText('Bewertet:', { exact: true })).toBeVisible()
  await expect(page.getByText('Offen:', { exact: true })).toBeVisible()
  await expect(
    page.locator('dl').filter({ has: page.getByText('Bewertet:', { exact: true }) }),
  ).toContainText('1')
  await expect(
    page.locator('dl').filter({ has: page.getByText('Offen:', { exact: true }) }),
  ).toContainText('0')
  await expect(card).toHaveCount(0)
})
