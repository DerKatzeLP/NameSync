const scope = self.registration.scope
const cachePrefix = `namesync:${scope}:`
const cacheName = `${cachePrefix}${revision}`
const urls = new Set(precache.map((file) => new URL(file, scope).href))
const shell = new URL('index.html', scope).href

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName)
      await cache.addAll([...urls].map((url) => new Request(url, { cache: 'reload' })))
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(cachePrefix) && key !== cacheName) await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('message', (event) => {
  if (event.data === 'namesync:activate') event.waitUntil(self.skipWaiting())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return

  // Serve the document and hashed assets from the same build until the update is accepted.
  const key = urls.has(request.url)
    ? request.url
    : request.mode === 'navigate' &&
        !new URL(request.url).pathname.startsWith(new URL('assets/', scope).pathname)
      ? shell
      : undefined
  if (key) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(cacheName)
        return (await cache.match(key)) ?? fetch(request)
      })(),
    )
  }
})
