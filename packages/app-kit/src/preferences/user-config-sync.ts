import { usePreferencesStore, type Preferences } from '@cristian-israel/ilumea_ui'

import {
  defaultTableState,
  isTableStateDefault,
  subscribeTableStateChanges,
  TABLE_STORAGE_PREFIX,
  TABLE_STORAGE_SUFFIX,
  tableStorageKey,
  type PersistedTableState,
} from '../data-table/storage'
import {
  readFavoriteIds,
  subscribeFavoritesStorageChanges,
  writeFavoriteIds,
} from '../navigation/favorites'

/**
 * Snapshot sincronizável por conta de usuário no Ilumea.
 * Rascunhos de formulário (`ilumea:draft:*`) ficam propositalmente de fora (sempre locais).
 */
export type IlumeaUserConfigSnapshot = {
  preferences: Preferences
  favorites: string[]
  tables: Record<string, PersistedTableState>
}

let applyingRemote = false

function readAllPersistedTables(): Record<string, PersistedTableState> {
  if (typeof window === 'undefined') return {}
  const tables: Record<string, PersistedTableState> = {}
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i)
      if (!key || !key.startsWith(TABLE_STORAGE_PREFIX) || !key.endsWith(TABLE_STORAGE_SUFFIX)) {
        continue
      }
      const tableId = key.slice(TABLE_STORAGE_PREFIX.length, -TABLE_STORAGE_SUFFIX.length)
      if (!tableId) continue
      const raw = window.localStorage.getItem(key)
      if (!raw) continue
      try {
        const parsed = { ...defaultTableState, ...(JSON.parse(raw) as Partial<PersistedTableState>) }
        if (!isTableStateDefault(parsed)) {
          tables[tableId] = parsed
        }
      } catch {
        /* ignora entrada corrompida */
      }
    }
  } catch {
    /* ambiente sem localStorage */
  }
  return tables
}

export function snapshotIlumeaUserConfig(): IlumeaUserConfigSnapshot {
  return {
    preferences: usePreferencesStore.getState().preferences,
    favorites: readFavoriteIds(),
    tables: readAllPersistedTables(),
  }
}

export function applyIlumeaUserConfig(snapshot: Partial<IlumeaUserConfigSnapshot>): void {
  applyingRemote = true
  try {
    if (snapshot.preferences && typeof snapshot.preferences === 'object') {
      usePreferencesStore.getState().hydrate(snapshot.preferences)
    }

    if (Array.isArray(snapshot.favorites)) {
      writeFavoriteIds(snapshot.favorites, { silent: true })
    }

    if (snapshot.tables && typeof snapshot.tables === 'object' && typeof window !== 'undefined') {
      try {
        const incomingKeys = new Set<string>()
        for (const [tableId, rawState] of Object.entries(snapshot.tables)) {
          if (!tableId || !rawState || typeof rawState !== 'object') continue
          const key = tableStorageKey(tableId)
          incomingKeys.add(key)
          const merged: PersistedTableState = { ...defaultTableState, ...rawState }
          window.localStorage.setItem(key, JSON.stringify(merged))
        }
        // Remove chaves de tabelas locais que não vieram no snapshot remoto para evitar vazamento entre contas
        const toRemove: string[] = []
        for (let i = 0; i < window.localStorage.length; i++) {
          const key = window.localStorage.key(i)
          if (
            key &&
            key.startsWith(TABLE_STORAGE_PREFIX) &&
            key.endsWith(TABLE_STORAGE_SUFFIX) &&
            !incomingKeys.has(key)
          ) {
            toRemove.push(key)
          }
        }
        for (const key of toRemove) {
          window.localStorage.removeItem(key)
        }
      } catch {
        /* ambiente sem localStorage */
      }
    }
  } finally {
    applyingRemote = false
  }
}

export function subscribeIlumeaUserConfigChanges(listener: () => void): () => void {
  const notify = () => {
    if (applyingRemote) return
    listener()
  }

  let prevPrefs = usePreferencesStore.getState().preferences
  const unsubPrefs = usePreferencesStore.subscribe((state) => {
    if (state.preferences !== prevPrefs) {
      prevPrefs = state.preferences
      notify()
    }
  })
  const unsubTables = subscribeTableStateChanges(notify)
  const unsubFavorites = subscribeFavoritesStorageChanges(notify)

  return () => {
    unsubPrefs()
    unsubTables()
    unsubFavorites()
  }
}
