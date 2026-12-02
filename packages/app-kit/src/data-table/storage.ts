import type { ColumnFiltersState, SortingState, VisibilityState } from '@tanstack/react-table'

import type { Density, PageSizeMode, TableStorage } from './types'

export type PersistedTableState = {
  sorting: SortingState
  columnVisibility: VisibilityState
  globalFilter: string
  columnFilters: ColumnFiltersState
  pageSizeMode: PageSizeMode
  density: Density
}

export const defaultTableState: PersistedTableState = {
  sorting: [],
  columnVisibility: {},
  globalFilter: '',
  columnFilters: [],
  pageSizeMode: 'dynamic',
  density: 'comfortable',
}

export function tableStorageKey(tableId: string) {
  return `ds:table:${tableId}:v1`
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
    storage.setItem(tableStorageKey(tableId), JSON.stringify(state))
  } catch {
    /* ignora falha de storage */
  }
}
