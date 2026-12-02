import { useSyncExternalStore } from 'react'

const dates = new Map<string, number>()
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

/** O projeto grava a data quando a carga termina. A tabela só lê. */
export function setLastUpdate(key: string, date: Date | number | null) {
  if (date == null) dates.delete(key)
  else dates.set(key, date instanceof Date ? date.getTime() : date)
  emit()
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange)
  return () => listeners.delete(onStoreChange)
}

export function useLastUpdate(key: string | undefined) {
  return useSyncExternalStore(
    subscribe,
    () => (key ? dates.get(key) : undefined),
    () => undefined,
  )
}
