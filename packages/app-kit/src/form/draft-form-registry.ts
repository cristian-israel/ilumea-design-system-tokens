import { useSyncExternalStore } from 'react'

export const DRAFT_FORMS_STORAGE_KEY = 'ilumea:draft-forms:v1'

export type DraftFormCatalogEntry = {
  draftKey: string
  label: string
  /** Default de produto do form (ex.: filtros = false). Ausente = herda global. */
  clearDraftOnSubmitDefault?: boolean
  lastSeenAt: number
}

type DraftFormCatalogState = {
  forms: Record<string, DraftFormCatalogEntry>
}

type Listener = () => void

const listeners = new Set<Listener>()

function readStoredCatalog(): DraftFormCatalogState {
  if (typeof window === 'undefined') return { forms: {} }
  try {
    const raw = localStorage.getItem(DRAFT_FORMS_STORAGE_KEY)
    if (!raw) return { forms: {} }
    const parsed = JSON.parse(raw) as { forms?: unknown }
    if (!parsed.forms || typeof parsed.forms !== 'object' || Array.isArray(parsed.forms)) {
      return { forms: {} }
    }
    const forms: Record<string, DraftFormCatalogEntry> = {}
    for (const [key, value] of Object.entries(parsed.forms as Record<string, unknown>)) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) continue
      const entry = value as Partial<DraftFormCatalogEntry>
      if (typeof entry.draftKey !== 'string' || entry.draftKey.length === 0) continue
      forms[key] = {
        draftKey: entry.draftKey,
        label: typeof entry.label === 'string' && entry.label.length > 0 ? entry.label : entry.draftKey,
        clearDraftOnSubmitDefault:
          typeof entry.clearDraftOnSubmitDefault === 'boolean'
            ? entry.clearDraftOnSubmitDefault
            : undefined,
        lastSeenAt: typeof entry.lastSeenAt === 'number' ? entry.lastSeenAt : Date.now(),
      }
    }
    return { forms }
  } catch {
    return { forms: {} }
  }
}

function persistCatalog(state: DraftFormCatalogState): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(DRAFT_FORMS_STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* segue sem persistir */
  }
}

function sortCatalog(forms: Record<string, DraftFormCatalogEntry>): DraftFormCatalogEntry[] {
  return Object.values(forms).sort((a, b) =>
    a.label.localeCompare(b.label, 'pt-BR', { sensitivity: 'base' }),
  )
}

let catalogState: DraftFormCatalogState = readStoredCatalog()
let catalogSnapshot: DraftFormCatalogEntry[] = sortCatalog(catalogState.forms)

function emit(): void {
  for (const listener of listeners) listener()
}

function setCatalogState(next: DraftFormCatalogState): void {
  catalogState = next
  catalogSnapshot = sortCatalog(next.forms)
  persistCatalog(next)
  emit()
}

export type RegisterDraftFormInput = {
  draftKey: string
  label?: string
  clearDraftOnSubmitDefault?: boolean
}

export function registerDraftForm(input: RegisterDraftFormInput): void {
  const draftKey = input.draftKey.trim()
  if (!draftKey) return

  const label =
    typeof input.label === 'string' && input.label.trim().length > 0
      ? input.label.trim()
      : draftKey
  const prev = catalogState.forms[draftKey]
  const nextEntry: DraftFormCatalogEntry = {
    draftKey,
    label,
    clearDraftOnSubmitDefault:
      typeof input.clearDraftOnSubmitDefault === 'boolean'
        ? input.clearDraftOnSubmitDefault
        : prev?.clearDraftOnSubmitDefault,
    lastSeenAt: Date.now(),
  }

  if (
    prev &&
    prev.label === nextEntry.label &&
    prev.clearDraftOnSubmitDefault === nextEntry.clearDraftOnSubmitDefault &&
    Date.now() - prev.lastSeenAt < 60_000
  ) {
    return
  }

  setCatalogState({
    forms: {
      ...catalogState.forms,
      [draftKey]: nextEntry,
    },
  })
}

export function getDraftFormCatalog(): DraftFormCatalogEntry[] {
  return catalogSnapshot
}

export function getDraftFormEntry(draftKey: string): DraftFormCatalogEntry | undefined {
  return catalogState.forms[draftKey]
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getServerSnapshot(): DraftFormCatalogEntry[] {
  return catalogSnapshot
}

/** Lista reativa do catálogo de formulários com draft (para Preferências). */
export function useDraftFormCatalog(): DraftFormCatalogEntry[] {
  return useSyncExternalStore(subscribe, getDraftFormCatalog, getServerSnapshot)
}
