const STORAGE_KEY = 'ds:nav-favorites:v1'

function readIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

function writeIds(key: string, ids: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(ids))
  } catch {
    /* segue sem persistir */
  }
}

export function createFavoritesStore(storageKey = STORAGE_KEY) {
  let ids = typeof window === 'undefined' ? [] : readIds(storageKey)
  const listeners = new Set<() => void>()

  const emit = () => {
    for (const listener of listeners) listener()
  }

  return {
    getIds: () => ids,
    has: (id: string) => ids.includes(id),
    toggle: (id: string) => {
      ids = ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]
      writeIds(storageKey, ids)
      emit()
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

export type FavoritesStore = ReturnType<typeof createFavoritesStore>
