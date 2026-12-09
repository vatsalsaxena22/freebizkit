import { useSyncExternalStore } from 'react'

/** Chromium's install prompt event (not yet in the DOM lib typings). */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferredPrompt: BeforeInstallPromptEvent | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

let started = false

/**
 * Register the service worker and listen for the browser's install prompt.
 * Call once from a client-side effect. `onUpdate` fires when a new version
 * has downloaded and is waiting to take over.
 */
export function initPwa(onUpdate: (apply: () => void) => void) {
  if (started || typeof window === 'undefined') return
  started = true

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event as BeforeInstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    notify()
  })

  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return

  const register = () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((registration) => {
        const offerUpdate = (worker: ServiceWorker | null) => {
          if (!worker || !navigator.serviceWorker.controller) return
          onUpdate(() => worker.postMessage({ type: 'SKIP_WAITING' }))
        }
        if (registration.waiting) offerUpdate(registration.waiting)
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing
          worker?.addEventListener('statechange', () => {
            if (worker.state === 'installed') offerUpdate(worker)
          })
        })
      })
      .catch(() => {
        // Offline support is a progressive enhancement; the site works without it.
      })

    let reloading = false
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloading) return
      reloading = true
      window.location.reload()
    })
  }

  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Returns an install function while the browser offers installation, otherwise null. */
export function useInstallPrompt() {
  const available = useSyncExternalStore(
    subscribe,
    () => deferredPrompt !== null,
    () => false,
  )
  if (!available) return null
  return async () => {
    const prompt = deferredPrompt
    if (!prompt) return
    deferredPrompt = null
    notify()
    await prompt.prompt()
    await prompt.userChoice.catch(() => undefined)
  }
}
