// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { createApp, h, nextTick, shallowRef } from 'vue'
import SwipeCard from '@/components/SwipeCard.vue'
import { i18n } from '@/i18n'
import type { NameEntry } from '@/selection'

it('unterscheidet horizontale, vertikale und abgebrochene Gesten pro Pointer', async () => {
  const entry = shallowRef<NameEntry>({ id: 'first', name: 'Yannick', gender: 'male' })
  const vote = vi.fn()
  const root = document.createElement('div')
  document.body.append(root)
  const app = createApp({ render: () => h(SwipeCard, { entry: entry.value, onVote: vote }) }).use(
    i18n,
  )
  app.mount(root)
  try {
    function send(type: string, x = 0, y = 0, pointerId = 1, isPrimary = true) {
      const card = root.querySelector<HTMLElement>('.swipe-card')!
      card.setPointerCapture = vi.fn()
      card.dispatchEvent(
        Object.assign(new Event(type, { bubbles: true }), {
          pointerId,
          isPrimary,
          button: 0,
          clientX: x,
          clientY: y,
        }),
      )
    }
    send('pointerdown', 0, 0, 2, false)
    send('pointerup', 100, 0, 2)
    send('pointerdown')
    send('pointermove', 80, 100)
    send('pointerup', 80, 100)
    expect(vote).not.toHaveBeenCalled()
    send('pointerdown')
    send('pointermove', -30)
    await nextTick()
    expect(root.textContent).toContain('Mag ich nicht')
    send('pointercancel')
    await nextTick()
    expect(root.textContent).not.toContain('Mag ich nicht')
    send('pointerdown')
    send('pointerup', -100, 0, 2)
    expect(vote).not.toHaveBeenCalled()
    send('pointerup', -100)
    expect(vote).toHaveBeenCalledExactlyOnceWith('first', 'no')
  } finally {
    app.unmount()
    root.remove()
  }
})
