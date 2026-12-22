import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

const mimeTypes: Record<string, string> = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  webmanifest: 'application/manifest+json',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
}

test('aktiviert ein Worker-Update erst nach Bestätigung und behält den Spielstand', async ({
  page,
}) => {
  const dist = join(process.cwd(), 'dist')
  const worker = await readFile(join(dist, 'sw.js'), 'utf8')
  let nextRevision = false
  // Each test gets an isolated origin, so parallel workers never mutate the shared build.
  const server = createServer(async (req, res) => {
    const path = new URL(req.url ?? '/', 'http://localhost').pathname
    if (path === '/sw.js') {
      const source = nextRevision
        ? worker.replace(/(const revision = ")([^"]+)/, '$1$2-update-test')
        : worker
      res
        .writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' })
        .end(source)
      return
    }
    const file =
      /^\/assets\/[\w.-]+$/.test(path) ||
      path === '/manifest.webmanifest' ||
      path === '/namesync-icon.svg'
        ? path.slice(1)
        : 'index.html'
    try {
      const content = await readFile(join(dist, file))
      res
        .writeHead(200, {
          'Content-Type': mimeTypes[file.split('.').at(-1)!] ?? 'application/octet-stream',
        })
        .end(content)
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Missing update fixture address')
  try {
    await page.goto(`http://127.0.0.1:${address.port}/`)
    await expect
      .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
      .toBe(true)
    await page.getByRole('link', { name: 'Neue Runde' }).click()
    await page.getByRole('radio', { name: 'Männlich' }).check()
    await page.getByRole('button', { name: 'Weiter' }).click()
    await page.getByRole('button', { name: 'Keiner' }).click()
    await page.getByRole('checkbox', { name: 'Y', exact: true }).check()
    await page.getByRole('button', { name: 'Weiter' }).click()
    await page.getByRole('button', { name: 'Runde starten' }).click()
    await page.getByRole('button', { name: 'Mag ich', exact: true }).click()
    await expect(page.getByText('Bewertet:', { exact: true })).toBeVisible()
    await expect(page.getByText('Offen:', { exact: true })).toBeVisible()
    await expect(
      page.locator('dl').filter({ has: page.getByText('Bewertet:', { exact: true }) }),
    ).toContainText('1')
    await expect(
      page.locator('dl').filter({ has: page.getByText('Offen:', { exact: true }) }),
    ).toContainText('0')

    nextRevision = true
    await page.evaluate(async () => {
      await (await navigator.serviceWorker.ready).update()
    })
    const update = page.getByRole('button', { name: 'Aktualisieren und neu laden' })
    await expect(update).toBeVisible({ timeout: 10_000 })
    expect(
      await page.evaluate(
        async () => (await caches.keys()).filter((key) => key.startsWith('namesync:')).length,
      ),
    ).toBe(2)
    await Promise.all([
      page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
      update.click(),
    ])
    await expect(page.getByText('Bewertet:', { exact: true })).toBeVisible()
    await expect(page.getByText('Offen:', { exact: true })).toBeVisible()
    await expect(
      page.locator('dl').filter({ has: page.getByText('Bewertet:', { exact: true }) }),
    ).toContainText('1')
    await expect(
      page.locator('dl').filter({ has: page.getByText('Offen:', { exact: true }) }),
    ).toContainText('0')
    await expect
      .poll(() =>
        page.evaluate(async () =>
          (await caches.keys()).filter((key) => key.startsWith('namesync:')),
        ),
      )
      .toEqual([expect.stringMatching(/-update-test$/)])
    await expect(update).toHaveCount(0)
  } finally {
    await page.close()
    server.closeAllConnections()
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    )
  }
})
