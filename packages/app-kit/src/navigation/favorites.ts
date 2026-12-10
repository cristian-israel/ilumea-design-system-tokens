export const FAVORITES_STORAGE_KEY = 'ds:nav-favorites:v1'

const favoriteChangeListeners = new Set<() => void>()
const favoriteHydrateListeners = new Map<string, Set<(ids: string[]) => void>>()

export function readFavoriteIds(key = FAVORITES_STORAGE_KEY): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function writeFavoriteIds(
  ids: string[],
  options?: { key?: string; silent?: boolean },
) {
  const key = options?.key ?? FAVORITES_STORAGE_KEY
  const clean = ids.filter((id) => typeof id === 'string')
  try {
    localStorage.setItem(key, JSON.stringify(clean))
  } catch {
    /* segue sem persistir */
  }
  const hydrators = favoriteHydrateListeners.get(key)
  if (hydrators) {
    for (const cb of hydrators) cb(clean)
  }
  if (!options?.silent) {
    for (const listener of favoriteChangeListeners) listener()
  }
}

export function subscribeFavoritesStorageChanges(listener: () => void): () => void {
  favoriteChangeListeners.add(listener)
  return () => {
    favoriteChangeListeners.delete(listener)
  }
}

export function createFavoritesStore(storageKey = FAVORITES_STORAGE_KEY) {
  let ids = typeof window === 'undefined' ? [] : readFavoriteIds(storageKey)
  const listeners = new Set<() => void>()

  const emit = () => {
    for (const listener of listeners) listener()
  }

  let hydrators = favoriteHydrateListeners.get(storageKey)
  if (!hydrators) {
    hydrators = new Set()
    favoriteHydrateListeners.set(storageKey, hydrators)
  }
  hydrators.add((next) => {
    ids = next
    emit()
  })

  return {
    getIds: () => ids,
    has: (id: string) => ids.includes(id),
    toggle: (id: string) => {
      ids = ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]
      writeFavoriteIds(ids, { key: storageKey })
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

export type FavoritesStore = ReturnType<typeof createFavoritesStore>
