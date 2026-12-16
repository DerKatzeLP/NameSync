// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'

it('startet die SPA erst nach der Auflösung der aktuellen Route', async () => {
  const root = document.createElement('div')
  root.id = 'app'
  document.body.append(root)
  window.history.replaceState(null, '', '/impressum')
  const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  try {
    await import('@/main')
    await vi.waitFor(() =>
      expect(root.querySelector('main .page-title')?.textContent?.trim()).toBe('Impressum'),
    )
    expect(root.querySelector('footer a[href="/datenschutz"]')).not.toBeNull()
  } finally {
    root.remove()
    window.history.replaceState(null, '', '/')
    scroll.mockRestore()
  }
}, 10_000)
