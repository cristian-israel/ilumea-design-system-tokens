import { create } from 'zustand'

import { runThemeTransition, type ThemeTransitionOrigin } from './theme-transition'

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
  /** Se true, rascunho de formulário zera no submit (fallback global). */
  clearDraftOnSubmit: boolean
  /**
   * Overrides por `draftKey`. Chave ausente = herda default do form ou o global.
   * Não invente chaves aqui — o catálogo de forms fica no app-kit.
   */
  clearDraftOnSubmitByForm: Record<string, boolean>
  /** Se true, permite notificações nativas do sistema quando a página está fora de foco. */
  systemNotifications: boolean
}

export type ResolvedMode = 'light' | 'dark'

export const PREFERENCES_STORAGE_KEY = 'ilumea:preferences:v1'

/**
 * Script inline bloqueante para colar no `<head>` do `index.html` dos apps.
 * Aplica `.dark` antes da primeira pintura sem piscar.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var r=localStorage.getItem('${PREFERENCES_STORAGE_KEY}');var m=r?JSON.parse(r).mode:'system';var d=m==='dark'||(m!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`

export const defaultPreferences: Preferences = {
  mode: 'system',
  toastPosition: 'top-center',
  tableDensity: 'comfortable',
  tableGridVertical: false,
  tableGridHorizontal: true,
  tableColumnLayout: 'auto',
  clearDraftOnSubmit: true,
  clearDraftOnSubmitByForm: {},
  systemNotifications: true,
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

function parseStoredPreferences(parsed: StoredPreferences): Preferences {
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
    clearDraftOnSubmitByForm: parseClearDraftOnSubmitByForm(parsed.clearDraftOnSubmitByForm),
    systemNotifications:
      typeof parsed.systemNotifications === 'boolean'
        ? parsed.systemNotifications
        : defaultPreferences.systemNotifications,
    ...resolveGrid(parsed),
  }
}

function readStored(): Preferences {
  if (typeof window === 'undefined') return defaultPreferences
  try {
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY)
    if (!raw) return defaultPreferences
    const parsed = JSON.parse(raw) as StoredPreferences
    return parseStoredPreferences(parsed)
  } catch {
    return defaultPreferences
  }
}

function parseClearDraftOnSubmitByForm(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const out: Record<string, boolean> = {}
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value === 'boolean' && key.length > 0) out[key] = value
  }
  return out
}

/**
 * Resolve se o rascunho deve limpar no submit:
 * override do usuário → default do form → global.
 */
export function resolveClearDraftOnSubmit(
  draftKey: string,
  formDefault?: boolean,
  preferences: Pick<Preferences, 'clearDraftOnSubmit' | 'clearDraftOnSubmitByForm'> = usePreferencesStore.getState()
    .preferences,
): boolean {
  const override = preferences.clearDraftOnSubmitByForm[draftKey]
  if (typeof override === 'boolean') return override
  if (typeof formDefault === 'boolean') return formDefault
  return preferences.clearDraftOnSubmit
}

export function setClearDraftOnSubmitForForm(draftKey: string, value: boolean): void {
  const { preferences, setPreferences } = usePreferencesStore.getState()
  setPreferences({
    clearDraftOnSubmitByForm: {
      ...preferences.clearDraftOnSubmitByForm,
      [draftKey]: value,
    },
  })
}

export function clearClearDraftOnSubmitForForm(draftKey: string): void {
  const { preferences, setPreferences } = usePreferencesStore.getState()
  if (!(draftKey in preferences.clearDraftOnSubmitByForm)) return
  const next = { ...preferences.clearDraftOnSubmitByForm }
  delete next[draftKey]
  setPreferences({ clearDraftOnSubmitByForm: next })
}

export function resolveMode(mode: PreferencesMode): ResolvedMode {
  if (mode === 'system') {
    if (typeof window === 'undefined') return 'light'
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return mode
}

export function applyMode(mode: PreferencesMode): ResolvedMode {
  const resolved = resolveMode(mode)
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', resolved === 'dark')
  }
  return resolved
}

export type SetPreferencesOptions = {
  /** Botão, evento de clique ou coordenadas de onde a transição circular de tema parte. */
  transitionOrigin?: ThemeTransitionOrigin
  /** Desativa a transição animada nesta chamada específica. */
  skipTransition?: boolean
}

type PreferencesStore = {
  preferences: Preferences
  resolvedMode: ResolvedMode
  setPreferences: (partial: Partial<Preferences>, options?: SetPreferencesOptions) => void
  hydrate: (partial?: Partial<Preferences>) => void
}

const initialPreferences = readStored()
const initialResolvedMode = applyMode(initialPreferences.mode)

export const usePreferencesStore = create<PreferencesStore>((set, get) => ({
  preferences: initialPreferences,
  resolvedMode: initialResolvedMode,
  hydrate: (partial) => {
    const preferences = partial
      ? parseStoredPreferences({ ...get().preferences, ...partial })
      : readStored()
    if (partial) {
      try {
        localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences))
      } catch {
        /* segue sem persistir */
      }
    }
    set({ preferences, resolvedMode: applyMode(preferences.mode) })
  },
  setPreferences: (partial, options) => {
    const prevResolvedMode = get().resolvedMode
    const preferences = { ...get().preferences, ...partial }
    try {
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences))
    } catch {
      /* segue sem persistir */
    }

    if (partial.mode === undefined) {
      set({ preferences, resolvedMode: prevResolvedMode })
      return
    }

    const nextResolvedMode = resolveMode(preferences.mode)
    const commit = () => {
      applyMode(preferences.mode)
      set({ preferences, resolvedMode: nextResolvedMode })
    }

    if (options?.skipTransition || nextResolvedMode === prevResolvedMode) {
      commit()
      return
    }

    runThemeTransition(commit, options?.transitionOrigin)
  },
}))
