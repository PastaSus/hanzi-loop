const CACHE_NAME = 'hanzi-loop-static-v1'
const STATIC_ASSETS = [
  '/',
  '/review',
  '/decks',
  '/progress',
  '/settings',
  '/offline',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached

      return fetch(event.request)
        .then((response) => {
          const cloned = response.clone()
          if (
            response.status === 200 &&
            response.type === 'basic'
          ) {
            const cacheEntry = caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, cloned)
            })
            event.waitUntil(cacheEntry)
          }
          return response
        })
        .catch(() => {
          return caches.match(event.request).then((fallback) => {
            if (fallback) return fallback
            if (event.request.mode === 'navigate') {
              return caches.match('/offline')
            }
            return new Response('Offline', { status: 503 })
          })
        })
    }),
  )
})
