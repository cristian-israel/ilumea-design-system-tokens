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

export const tableDensities = ['comfortable', 'compact'] as const
export type TableDensity = (typeof tableDensities)[number]

export const tableColumnLayouts = ['auto', 'stable'] as const
export type TableColumnLayout = (typeof tableColumnLayouts)[number]

export type Preferences = {
  mode: PreferencesMode
  toastPosition: ToastPosition
  /** Densidade de todas as DataTables. */
  tableDensity: TableDensity
  /** Linhas verticais entre colunas na DataTable. */
  tableGridVertical: boolean
  /** Linhas horizontais entre linhas na DataTable. */
  tableGridHorizontal: boolean
  /**
   * `stable` = table-layout fixed (larguras não saltam ao paginar).
   * `auto` = browser recalcula pelo conteúdo da página.
   */
  tableColumnLayout: TableColumnLayout
  /** Se true, rascunho de formulário zera no submit. */
  clearDraftOnSubmit: boolean
}

export type ResolvedMode = 'light' | 'dark'

const STORAGE_KEY = 'ilumea:preferences:v1'

export const defaultPreferences: Preferences = {
  mode: 'system',
  toastPosition: 'top-center',
  tableDensity: 'comfortable',
  tableGridVertical: true,
  tableGridHorizontal: false,
  tableColumnLayout: 'auto',
  clearDraftOnSubmit: true,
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
      tableDensity: tableDensities.includes(parsed.tableDensity as TableDensity)
        ? (parsed.tableDensity as TableDensity)
        : defaultPreferences.tableDensity,
      tableColumnLayout: tableColumnLayouts.includes(parsed.tableColumnLayout as TableColumnLayout)
        ? (parsed.tableColumnLayout as TableColumnLayout)
        : defaultPreferences.tableColumnLayout,
      clearDraftOnSubmit:
        typeof parsed.clearDraftOnSubmit === 'boolean'
          ? parsed.clearDraftOnSubmit
          : defaultPreferences.clearDraftOnSubmit,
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
