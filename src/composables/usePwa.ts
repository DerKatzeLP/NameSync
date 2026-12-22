import { onMounted, onUnmounted, ref } from 'vue'

export function usePwa() {
  const offlineReady = ref(false)
  const updateAvailable = ref(false)
  const updating = ref(false)
  const updateFailed = ref(false)
  let registration: ServiceWorkerRegistration | undefined
  let installing: ServiceWorker | null = null
  let container: ServiceWorkerContainer | undefined
  let activationTimer: ReturnType<typeof setTimeout> | undefined
  let disposed = false

  function syncState() {
    offlineReady.value = Boolean(container?.controller)
    updateAvailable.value = offlineReady.value && Boolean(registration?.waiting)
  }

  function watchInstallation() {
    installing?.removeEventListener('statechange', syncState)
    installing = registration?.installing ?? null
    installing?.addEventListener('statechange', syncState)
    syncState()
  }

  function onControllerChange() {
    clearTimeout(activationTimer)
    syncState()
    if (updating.value) window.location.reload()
  }

  async function register() {
    if (
      !import.meta.env.PROD ||
      import.meta.env.MODE === 'single' ||
      !('serviceWorker' in navigator)
    )
      return
    container = navigator.serviceWorker
    container.addEventListener('controllerchange', onControllerChange)
    try {
      const worker = new URL(`${import.meta.env.BASE_URL}sw.js`, window.location.origin)
      const result = await container.register(worker, { updateViaCache: 'none' })
      if (disposed) return
      registration = result
      registration.addEventListener('updatefound', watchInstallation)
      watchInstallation()
    } catch (error) {
      console.warn('NameSync could not enable offline mode:', error)
    }
  }

  function activateUpdate() {
    if (!registration?.waiting || updating.value) return
    updateFailed.value = false
    updating.value = true
    try {
      registration.waiting.postMessage('namesync:activate')
      activationTimer = setTimeout(() => {
        updating.value = false
        updateFailed.value = true
        syncState()
      }, 10_000)
    } catch (error) {
      updating.value = false
      updateFailed.value = true
      console.warn('NameSync could not activate the update:', error)
    }
  }

  onMounted(() => {
    void register()
  })
  onUnmounted(() => {
    disposed = true
    clearTimeout(activationTimer)
    container?.removeEventListener('controllerchange', onControllerChange)
    registration?.removeEventListener('updatefound', watchInstallation)
    installing?.removeEventListener('statechange', syncState)
  })

  return { offlineReady, updateAvailable, updating, updateFailed, activateUpdate }
}
