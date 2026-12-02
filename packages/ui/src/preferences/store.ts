import { create } from 'zustand'

export const preferencesModes = ['system', 'light', 'dark'] as const
export type PreferencesMode = (typeof preferencesModes)[number]

export const toastPositions = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
] as const
export type ToastPosition = (typeof toastPositions)[number]

export type Preferences = {
  mode: PreferencesMode
  toastPosition: ToastPosition
  /** Linhas verticais entre colunas na DataTable. */
  tableGridVertical: boolean
  /** Linhas horizontais entre linhas na DataTable. */
  tableGridHorizontal: boolean
}

export type ResolvedMode = 'light' | 'dark'

const STORAGE_KEY = 'ilumea:preferences:v1'

export const defaultPreferences: Preferences = {
  mode: 'system',
  toastPosition: 'top-center',
  tableGridVertical: true,
  tableGridHorizontal: false,
}

type StoredPreferences = Partial<Preferences> & {
  /** Legado: true = as duas; false = nenhuma. */
  tableGridLines?: boolean
}

function resolveGrid(parsed: StoredPreferences): Pick<Preferences, 'tableGridVertical' | 'tableGridHorizontal'> {
  const hasNew =
    typeof parsed.tableGridVertical === 'boolean' || typeof parsed.tableGridHorizontal === 'boolean'
  if (hasNew) {
    return {
      tableGridVertical:
        typeof parsed.tableGridVertical === 'boolean'
          ? parsed.tableGridVertical
          : defaultPreferences.tableGridVertical,
      tableGridHorizontal:
        typeof parsed.tableGridHorizontal === 'boolean'
          ? parsed.tableGridHorizontal
          : defaultPreferences.tableGridHorizontal,
    }
  }
  if (typeof parsed.tableGridLines === 'boolean') {
    return {
      tableGridVertical: parsed.tableGridLines,
      tableGridHorizontal: parsed.tableGridLines,
    }
  }
  return {
    tableGridVertical: defaultPreferences.tableGridVertical,
    tableGridHorizontal: defaultPreferences.tableGridHorizontal,
  }
}

function readStored(): Preferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultPreferences
    const parsed = JSON.parse(raw) as StoredPreferences
    return {
      mode: preferencesModes.includes(parsed.mode as PreferencesMode)
        ? (parsed.mode as PreferencesMode)
        : defaultPreferences.mode,
      toastPosition: toastPositions.includes(parsed.toastPosition as ToastPosition)
        ? (parsed.toastPosition as ToastPosition)
        : defaultPreferences.toastPosition,
      ...resolveGrid(parsed),
    }
  } catch {
    return defaultPreferences
  }
}

export function resolveMode(mode: PreferencesMode): ResolvedMode {
  if (mode === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return mode
}

export function applyMode(mode: PreferencesMode): ResolvedMode {
  const resolved = resolveMode(mode)
  document.documentElement.classList.toggle('dark', resolved === 'dark')
  return resolved
}

type PreferencesStore = {
  preferences: Preferences
  resolvedMode: ResolvedMode
  setPreferences: (partial: Partial<Preferences>) => void
  hydrate: () => void
}

export const usePreferencesStore = create<PreferencesStore>((set, get) => ({
  preferences: defaultPreferences,
  resolvedMode: 'light',
  hydrate: () => {
    const preferences = readStored()
    set({ preferences, resolvedMode: applyMode(preferences.mode) })
  },
  setPreferences: (partial) => {
    const preferences = { ...get().preferences, ...partial }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
    } catch {
      /* segue sem persistir */
    }
    const resolvedMode =
      partial.mode !== undefined ? applyMode(preferences.mode) : get().resolvedMode
    set({ preferences, resolvedMode })
  },
}))
