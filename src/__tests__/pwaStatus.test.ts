// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { createApp, nextTick, ref } from 'vue'
import PwaStatus from '@/components/PwaStatus.vue'
import { i18n } from '@/i18n'
import { usePwa } from '@/composables/usePwa'

vi.mock('@/composables/usePwa', () => ({ usePwa: vi.fn() }))

it('zeigt Offline-Bereitschaft, ein wartendes Update und einen Aktivierungsfehler', async () => {
  const state = {
    offlineReady: ref(false),
    updateAvailable: ref(false),
    updating: ref(false),
    updateFailed: ref(false),
    activateUpdate: vi.fn(),
  }
  vi.mocked(usePwa).mockReturnValue(state)
  const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
  const root = document.createElement('div')
  const app = createApp(PwaStatus).use(i18n)
  app.mount(root)
  try {
    expect(root.textContent).toBe('')
    online.mockReturnValue(false)
    window.dispatchEvent(new Event('offline'))
    await nextTick()
    expect(root.textContent).toContain('noch nicht vollständig')
    state.offlineReady.value = true
    state.updateAvailable.value = true
    await nextTick()
    expect(root.textContent).toContain('NameSync ist weiterhin verfügbar')
    const update = root.querySelector('button')!
    update.click()
    expect(state.activateUpdate).toHaveBeenCalledOnce()
    state.updating.value = true
    await nextTick()
    expect(update.disabled).toBe(true)
    state.updateFailed.value = true
    await nextTick()
    expect(root.querySelector('[role=alert]')?.textContent).toContain(
      'konnte nicht aktiviert werden',
    )
  } finally {
    app.unmount()
    online.mockRestore()
  }
})
