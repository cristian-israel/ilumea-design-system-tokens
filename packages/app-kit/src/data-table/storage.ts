import type { ColumnFiltersState, SortingState, VisibilityState } from '@tanstack/react-table'

import type { PageSizeMode, TableStorage } from './types'

export type PersistedTableState = {
  sorting: SortingState
  columnVisibility: VisibilityState
  globalFilter: string
  columnFilters: ColumnFiltersState
  pageSizeMode: PageSizeMode
  rowBgEnabled?: boolean
  rowBgOpacity?: number
}

export const defaultTableState: PersistedTableState = {
  sorting: [],
  columnVisibility: {},
  globalFilter: '',
  columnFilters: [],
  pageSizeMode: 'dynamic',
}

export const TABLE_STORAGE_PREFIX = 'ds:table:'
export const TABLE_STORAGE_SUFFIX = ':v1'

export function tableStorageKey(tableId: string) {
  return `${TABLE_STORAGE_PREFIX}${tableId}${TABLE_STORAGE_SUFFIX}`
}

export function isTableStateDefault(state: PersistedTableState): boolean {
  return (
    state.sorting.length === 0 &&
    Object.keys(state.columnVisibility).length === 0 &&
    state.globalFilter === '' &&
    state.columnFilters.length === 0 &&
    state.pageSizeMode === defaultTableState.pageSizeMode
  )
}

const tableChangeListeners = new Set<() => void>()

export function subscribeTableStateChanges(listener: () => void): () => void {
  tableChangeListeners.add(listener)
  return () => {
    tableChangeListeners.delete(listener)
  }
}

function emitTableStateChange() {
  for (const listener of tableChangeListeners) listener()
}

const memory = new Map<string, string>()

export const memoryStorage: TableStorage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => {
    memory.set(key, value)
  },
}

export function browserStorage(): TableStorage {
  return {
    getItem: (key) => {
      try {
        return localStorage.getItem(key)
      } catch {
        return null
      }
    },
    setItem: (key, value) => {
      try {
        localStorage.setItem(key, value)
      } catch {
        /* a tabela segue sem persistir */
      }
    },
  }
}

export function readTableState(storage: TableStorage, tableId: string): PersistedTableState {
  try {
    const raw = storage.getItem(tableStorageKey(tableId))
    if (!raw) return defaultTableState
    return { ...defaultTableState, ...JSON.parse(raw) }
  } catch {
    return defaultTableState
  }
}

export function writeTableState(storage: TableStorage, tableId: string, state: PersistedTableState) {
  try {
    const key = tableStorageKey(tableId)
    const prev = storage.getItem(key)
    const next = JSON.stringify(state)
    if (prev === next) return
    storage.setItem(key, next)
    if (prev === null && isTableStateDefault(state)) return
    emitTableStateChange()
  } catch {
    /* ignora falha de storage */
  }
}
