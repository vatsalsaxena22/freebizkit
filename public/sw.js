/* FreeBizKit service worker — offline support for the browser-based tools.
 * Pages: network-first, falling back to the last cached copy, then /offline.html.
 * Hashed build assets: cache-first. Other static files and fonts: stale-while-revalidate.
 * API, auth, Netlify internals and non-GET requests always go to the network. */
const VERSION = 'v1'
const PAGES = `fbk-pages-${VERSION}`
const ASSETS = `fbk-assets-${VERSION}`
const STATIC = `fbk-static-${VERSION}`
const CURRENT = [PAGES, ASSETS, STATIC]
const OFFLINE_URL = '/offline.html'

const PRECACHE_PAGES = [
  '/',
  '/tools/',
  '/calculators/',
  '/templates/',
  '/tools/invoice-generator/',
  '/tools/quotation-generator/',
  '/tools/receipt-generator/',
  '/calculators/gst-calculator/',
  '/calculators/profit-margin-calculator/',
  '/calculators/markup-calculator/',
  '/calculators/discount-calculator/',
  '/calculators/freelance-rate-calculator/',
  '/calculators/roi-calculator/',
]
const PRECACHE_STATIC = [
  OFFLINE_URL,
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
]
const NETWORK_ONLY = [/^\/api\//, /^\/\.netlify\//, /^\/__forms\.html/, /^\/sw\.js$/]
const MAX_ASSETS = 200

async function precache() {
  const [pages, assets, statics] = await Promise.all(CURRENT.map((n) => caches.open(n)))
  await Promise.all(PRECACHE_STATIC.map((url) => statics.add(url).catch(() => undefined)))
  const assetUrls = new Set()
  await Promise.all(
    PRECACHE_PAGES.map(async (url) => {
      try {
        const res = await fetch(url, { cache: 'no-cache' })
        if (!res.ok) return
        const html = await res.clone().text()
        for (const m of html.matchAll(/["'](\/assets\/[^"'?#\s]+)["']/g)) assetUrls.add(m[1])
        await pages.put(url, res)
      } catch {
        // Skip pages that fail; they are cached on first visit instead.
      }
    }),
  )
  await Promise.all([...assetUrls].map((url) => assets.add(url).catch(() => undefined)))
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((k) => k.startsWith('fbk-') && !CURRENT.includes(k))
          .map((k) => caches.delete(k)),
      )
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable()
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting()
})

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName)
  const keys = await cache.keys()
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i])
}

async function handleNavigation(event) {
  const url = new URL(event.request.url)
  // Pages live at /path/ — normalise so /tools and /tools/ share one cache entry.
  const key = /\.[a-z0-9]+$/i.test(url.pathname) ? url.pathname : url.pathname.replace(/\/*$/, '/')
  const cache = await caches.open(PAGES)
  try {
    const preloaded = await event.preloadResponse
    const res = preloaded || (await fetch(event.request))
    if (res.ok && res.type === 'basic') cache.put(key, res.clone())
    return res
  } catch {
    return (
      (await cache.match(key)) ||
      (await caches.match(OFFLINE_URL)) ||
      new Response('You are offline.', { status: 503, headers: { 'Content-Type': 'text/plain' } })
    )
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(ASSETS)
  const hit = await cache.match(request)
  if (hit) return hit
  const res = await fetch(request)
  if (res.ok) {
    cache.put(request, res.clone())
    trim(ASSETS, MAX_ASSETS)
  }
  return res
}

async function staleWhileRevalidate(event) {
  const cache = await caches.open(STATIC)
  const hit = await cache.match(event.request)
  const network = fetch(event.request)
    .then((res) => {
      if (res.ok || res.type === 'opaque') cache.put(event.request, res.clone())
      return res
    })
    .catch(() => undefined)
  if (hit) {
    event.waitUntil(network)
    return hit
  }
  return (await network) || Response.error()
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  const sameOrigin = url.origin === self.location.origin

  if (sameOrigin) {
    if (NETWORK_ONLY.some((re) => re.test(url.pathname))) return
    if (request.mode === 'navigate') return event.respondWith(handleNavigation(event))
    if (url.pathname.startsWith('/assets/')) return event.respondWith(cacheFirst(request))
    if (/\.(?:png|svg|ico|webp|jpg|jpeg|webmanifest|woff2?)$/.test(url.pathname)) {
      return event.respondWith(staleWhileRevalidate(event))
    }
    return
  }

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(staleWhileRevalidate(event))
  }
})
