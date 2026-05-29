// TasaIA Service Worker v2.3 — app.js siempre desde red
const CACHE_VERSION = 'tasaia-v70'
const STATIC_CACHE  = `${CACHE_VERSION}-static`

// NUNCA cachear estos archivos — siempre red
const NO_CACHE = [
  '/app.js',
  '/index.html',
]

// Solo cachear assets que no cambian
const CACHE_ONLY = [
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
]

const NO_CACHE_PATTERNS = [
  /supabase\.co/,
  /stripe\.com/,
  /googleapis\.com/,
  /api\.anthropic\.com/,
]

self.addEventListener('install', (event) => {
  // Activar inmediatamente sin esperar
  self.skipWaiting()
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return Promise.allSettled(
        CACHE_ONLY.map(url => cache.add(url).catch(() => {}))
      )
    })
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      // Borrar TODAS las cachés antiguas
      caches.keys().then((names) =>
        Promise.all(names.map(name => {
          if (name !== STATIC_CACHE) {
            console.log('SW: borrando caché', name)
            return caches.delete(name)
          }
        }))
      ),
      // Tomar control inmediatamente
      self.clients.claim()
    ])
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  if (request.method !== 'GET') return
  if (url.protocol === 'chrome-extension:') return
  if (!url.protocol.startsWith('http')) return
  if (NO_CACHE_PATTERNS.some(p => p.test(request.url))) return

  // app.js e index.html: SIEMPRE red, nunca caché
  if (NO_CACHE.some(path => url.pathname === path || url.pathname.startsWith(path + '?'))) {
    event.respondWith(
      fetch(request, { cache: 'no-store' }).catch(() => caches.match(request))
    )
    return
  }

  // Navegación: red primero
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .catch(() => caches.match('/index.html'))
    )
    return
  }

  // Google Fonts: caché primero
  if (url.hostname.includes('fonts.google') || url.hostname.includes('fonts.gstatic')) {
    event.respondWith(
      caches.match(request).then(cached => cached || fetch(request))
    )
    return
  }

  // Iconos/imágenes estáticas: caché primero
  if (CACHE_ONLY.some(path => url.pathname === path)) {
    event.respondWith(
      caches.match(request).then(cached => cached || fetch(request))
    )
    return
  }

  // Todo lo demás: red
  event.respondWith(fetch(request).catch(() => new Response('', {status: 408})))
})

self.addEventListener('push', (event) => {
  if (!event.data) return
  try {
    const data = event.data.json()
    self.registration.showNotification(data.title || 'TasaIA', {
      body: data.body || '',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-72.png',
      data: data.url ? { url: data.url } : {},
    })
  } catch(e) {}
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url || '/'
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(list => {
      for (const client of list) {
        if (client.url === url && 'focus' in client) return client.focus()
      }
      if (clients.openWindow) return clients.openWindow(url)
    })
  )
})
