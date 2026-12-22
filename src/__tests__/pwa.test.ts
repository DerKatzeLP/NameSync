// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { createApp, h } from 'vue'
import { usePwa } from '@/composables/usePwa'

let app: ReturnType<typeof createApp> | undefined

function mountPwa() {
  let state!: ReturnType<typeof usePwa>
  app = createApp({
    setup() {
      state = usePwa()
      return () => h('div')
    },
  })
  app.mount(document.createElement('div'))
  return state
}

function mockWorker() {
  const worker = Object.assign(new EventTarget(), { postMessage: vi.fn() })
  const registration = Object.assign(new EventTarget(), {
    installing: null as EventTarget | null,
    waiting: null as typeof worker | null,
  })
  const container = Object.assign(new EventTarget(), {
    controller: null as EventTarget | null,
    register: vi.fn().mockResolvedValue(registration),
  })
  vi.stubEnv('PROD', true)
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: container })
  return { worker, registration, container }
}

afterEach(() => {
  app?.unmount()
  app = undefined
  Reflect.deleteProperty(navigator, 'serviceWorker')
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

it('meldet Offline-Bereitschaft erst bei einem aktiven Controller und räumt Listener auf', async () => {
  const { worker, registration, container } = mockWorker()
  const remove = vi.spyOn(container, 'removeEventListener')
  const state = mountPwa()
  await Promise.resolve()
  expect(container.register).toHaveBeenCalledWith(new URL('/sw.js', location.origin), {
    updateViaCache: 'none',
  })
  expect(state.offlineReady.value).toBe(false)
  state.activateUpdate()
  expect(worker.postMessage).not.toHaveBeenCalled()
  container.controller = worker
  container.dispatchEvent(new Event('controllerchange'))
  expect(state.offlineReady.value).toBe(true)
  registration.installing = worker
  registration.dispatchEvent(new Event('updatefound'))
  registration.waiting = worker
  worker.dispatchEvent(new Event('statechange'))
  expect(state.updateAvailable.value).toBe(true)
  app?.unmount()
  app = undefined
  expect(remove).toHaveBeenCalledWith('controllerchange', expect.any(Function))
  registration.waiting = null
  worker.dispatchEvent(new Event('statechange'))
  expect(state.updateAvailable.value).toBe(true)
})

it('lässt Updates erneut versuchen, wenn der Worker nicht antwortet oder die Nachricht fehlschlägt', async () => {
  vi.useFakeTimers()
  const { worker, registration, container } = mockWorker()
  container.controller = worker
  registration.waiting = worker
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const state = mountPwa()
  await Promise.resolve()
  state.activateUpdate()
  state.activateUpdate()
  expect(worker.postMessage).toHaveBeenCalledExactlyOnceWith('namesync:activate')
  expect(state.updating.value).toBe(true)
  await vi.advanceTimersByTimeAsync(10_000)
  expect(state.updating.value).toBe(false)
  expect(state.updateFailed.value).toBe(true)
  worker.postMessage.mockImplementationOnce(() => {
    throw new Error('Worker gone')
  })
  state.activateUpdate()
  expect(warn).toHaveBeenCalledOnce()
  expect(state.updateFailed.value).toBe(true)
  expect(state.updating.value).toBe(false)
})

it('behandelt einen nicht unterstützten Browser und Registrierungsfehler', async () => {
  vi.stubEnv('PROD', true)
  expect(mountPwa().offlineReady.value).toBe(false)
  app?.unmount()
  const { container } = mockWorker()
  const error = new Error('Registration failed')
  container.register.mockRejectedValueOnce(error)
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const state = mountPwa()
  await Promise.resolve()
  expect(state.offlineReady.value).toBe(false)
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('offline mode'), error)
})

it('registriert im Single-File-Build keinen Service Worker', async () => {
  vi.stubEnv('MODE', 'single')
  const { container } = mockWorker()
  mountPwa()
  await Promise.resolve()
  expect(container.register).not.toHaveBeenCalled()
})
