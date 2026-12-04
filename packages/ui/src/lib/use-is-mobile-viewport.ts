import { useSyncExternalStore } from 'react'

/** Alinhado ao `md` do shell (`min-width: 768px`). */
export const MOBILE_VIEWPORT_QUERY = '(max-width: 767px)'

function subscribe(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const media = window.matchMedia(MOBILE_VIEWPORT_QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function getSnapshot() {
  if (typeof window === 'undefined' || !window.matchMedia) return true
  return window.matchMedia(MOBILE_VIEWPORT_QUERY).matches
}

/** Viewport estreito (telefone / drawer). SSR assume mobile. */
export function useIsMobileViewport() {
  return useSyncExternalStore(subscribe, getSnapshot, () => true)
}
