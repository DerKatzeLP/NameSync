import { expect, test } from '@playwright/test'

test('hält den Footer auf kurzen und langen Seiten am unteren Bildschirmrand', async ({ page }) => {
  const height = 720
  await page.setViewportSize({ width: 320, height })
  await page.goto('/')
  const footer = page.getByRole('contentinfo')
  const footerBottom = () =>
    footer.evaluate((element) => Math.round(element.getBoundingClientRect().bottom))
  await expect.poll(footerBottom).toBe(height)

  await footer.getByRole('link', { name: 'Datenschutzhinweise' }).click()
  await expect(page.getByRole('heading', { name: 'Datenschutzhinweise' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(height)
  await expect.poll(footerBottom).toBe(height)
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect.poll(footerBottom).toBe(height)
  const articleBottom = await page
    .locator('article')
    .evaluate((el) => el.getBoundingClientRect().bottom)
  expect(articleBottom).toBeLessThanOrEqual((await footer.boundingBox())!.y)
})

test('behält auf schmalen Displays Fokus, Touch-Flächen und native Auswahl', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('/')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 248, 236)')
  const start = page.getByRole('link', { name: 'Neue Runde' })
  const target = await start.boundingBox()
  expect(target?.height).toBeGreaterThanOrEqual(44)

  await page.keyboard.press('Tab')
  for (let i = 0; i < 5 && !(await start.evaluate((link) => link.matches(':focus-visible'))); i++) {
    await page.keyboard.press('Tab')
  }
  await expect(start).toBeFocused()
  await expect(start).toHaveCSS('outline-color', 'rgb(37, 93, 153)')
  await page.keyboard.press('Enter')
  const gender = page.getByRole('radio', { name: 'Weiblich' })
  await gender.check()
  await expect(gender).toBeChecked()
  await expect(gender.locator('..')).toHaveCSS('background-color', 'rgb(225, 239, 226)')
  await page.getByRole('button', { name: 'Weiter' }).click()
  for (const letter of ['Q', 'X', 'Ä', 'Ö', 'Ü', 'ẞ']) {
    await expect(page.getByRole('checkbox', { name: letter, exact: true })).toBeEnabled()
  }
  const tiles = await page.getByRole('checkbox').evaluateAll((inputs) =>
    inputs.map((input) => {
      const { x, y, width, height } = input.closest('label')!.getBoundingClientRect()
      return { x, y, width, height }
    }),
  )
  expect(tiles.length).toBeGreaterThanOrEqual(30)
  expect(tiles.every(({ width, height }) => width === 44 && height === 44)).toBe(true)
  const columnPositions = [...new Set(tiles.map(({ x }) => x))]
  const rowPositions = [...new Set(tiles.map(({ y }) => y))]
  for (const positions of [columnPositions, rowPositions]) {
    expect(positions.length).toBeGreaterThan(1)
    expect(positions.slice(1).every((position, index) => position - positions[index]! === 52)).toBe(
      true,
    )
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})
