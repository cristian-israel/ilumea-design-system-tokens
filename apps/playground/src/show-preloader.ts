export const SHOW_PRELOADER_KEY = 'ilumea:playground:show-preloader'

const listeners = new Set<(value: boolean) => void>()

export function readShowPreloader(): boolean {
  try {
    return localStorage.getItem(SHOW_PRELOADER_KEY) !== '0'
  } catch {
    return true
  }
}

export function writeShowPreloader(on: boolean) {
  try {
    localStorage.setItem(SHOW_PRELOADER_KEY, on ? '1' : '0')
  } catch {
    /* ignore */
  }
  document.documentElement.toggleAttribute('data-hide-boot-preloader', !on)
  listeners.forEach((listener) => listener(on))
}

export function subscribeShowPreloader(listener: (value: boolean) => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
