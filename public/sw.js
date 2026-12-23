const SHELL_CACHE = 'my-peace-shell-v3'
const ASSET_CACHE = 'my-peace-assets-v1'
// Replaced with the build's asset list by the Vite plugin; empty in dev.
const PRECACHE_ASSETS = self.__PRECACHE_ASSETS__ || []
const SHELL_FILES = [
  '/',
  '/index.html',
  '/favicon.ico',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
  '/manifest.webmanifest',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_FILES)),
      // Fetch each asset individually so one hiccup can't abort the install.
      caches.open(ASSET_CACHE).then((cache) =>
        Promise.all(
          PRECACHE_ASSETS.map((url) =>
            cache
              .match(url)
              .then((cached) => cached || cache.add(url).catch(() => {}))
          )
        )
      ),
    ]).then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== ASSET_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Pages: always try the network so a new deploy shows up, fall back offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(SHELL_CACHE).then((cache) => cache.put('/index.html', copy))
          return response
        })
        .catch(() =>
          caches
            .match('/index.html')
            .then((cached) => cached || caches.match('/'))
        )
    )
    return
  }

  // Hashed build assets and images: cache first, then network.
  if (url.pathname.startsWith('/assets/') || /\.(png|svg|webp|jpg|jpeg|woff2?)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            const copy = response.clone()
            caches
              .open(ASSET_CACHE)
              .then((cache) => cache.put(request, copy))
            return response
          })
      )
    )
  }
})

// Focus an open My Peace window (and ask it to show the agenda) or open a new
// one when a deadline notification is clicked.
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const data = event.notification.data || {}
  const targetUrl = new URL(data.url || '/#agenda', self.location.origin).href

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        const client = clients.find((item) => {
          try {
            return new URL(item.url).origin === self.location.origin
          } catch {
            return false
          }
        })
        if (client) {
          return client
            .focus()
            .then((focused) => {
              const target = focused || client
              if (typeof target.postMessage === 'function') {
                target.postMessage({ type: 'OPEN_AGENDA' })
              }
              return target
            })
            .catch(() => self.clients.openWindow(targetUrl))
        }
        return self.clients.openWindow(targetUrl)
      })
  )
})
