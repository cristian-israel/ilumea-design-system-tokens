import { useMemo, useSyncExternalStore } from 'react'
import { create, type StateCreator, type StoreApi } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ZodTypeAny } from 'zod'

export type DraftMode = 'cache' | 'persist'

export type FormDraftStore<T> = {
  data: Partial<T>
  setAll: (values: Partial<T>) => void
  setField: <K extends keyof T>(key: K, value: T[K]) => void
  reset: () => void
}

export type FormDraftStoreMethods<T> = Pick<FormDraftStore<T>, 'setAll' | 'setField' | 'reset'>

export type CreateDraftStoreOptions = {
  formId: string
  mode?: DraftMode
  schema?: ZodTypeAny
}

type PersistApi = {
  persist?: {
    hasHydrated: () => boolean
    onFinishHydration: (cb: () => void) => () => void
  }
}

export const draftStores: Record<string, StoreApi<FormDraftStore<object>>> = {}

function getDraftSchema(schema: ZodTypeAny): ZodTypeAny {
  if ('partial' in schema && typeof schema.partial === 'function') {
    return schema.partial() as ZodTypeAny
  }
  return schema
}

export function sanitizeDraftData<T extends object>(
  schema: ZodTypeAny | undefined,
  data: unknown,
): Partial<T> {
  if (!schema) return (data ?? {}) as Partial<T>
  const parsed = getDraftSchema(schema).safeParse(data ?? {})
  if (parsed.success) return parsed.data as Partial<T>
  if (data && typeof data === 'object') return data as Partial<T>
  return {}
}

function shouldRewritePersistedDraft(raw: unknown, cleaned: unknown): boolean {
  return JSON.stringify(raw ?? {}) !== JSON.stringify(cleaned ?? {})
}

export function getOrCreateDraftStore<T extends object>({
  formId,
  mode = 'cache',
  schema,
}: CreateDraftStoreOptions): StoreApi<FormDraftStore<T>> {
  if (draftStores[formId]) {
    return draftStores[formId] as StoreApi<FormDraftStore<T>>
  }

  const sanitize = (data: unknown) => sanitizeDraftData<T>(schema, data)

  const initializer: StateCreator<FormDraftStore<T>> = (set) => ({
    data: {} as Partial<T>,
    setAll: (values) => set({ data: sanitize(values) }),
    setField: (key, value) =>
      set((state) => ({
        data: sanitize({ ...state.data, [key]: value }),
      })),
    reset: () => set({ data: {} }),
  })

  let store: StoreApi<FormDraftStore<T>>

  if (mode === 'persist') {
    let rawPersistedData: unknown

    store = create<FormDraftStore<T>>()(
      persist(initializer, {
        name: `ilumea:draft:${formId}`,
        partialize: (state) => ({ data: state.data }),
        merge: (persisted, current) => {
          const p = persisted as { data?: unknown }
          rawPersistedData = p?.data
          return { ...current, data: sanitize(p?.data) }
        },
        onRehydrateStorage: () => (state) => {
          if (!schema || !state) return
          const cleaned = state.data
          if (!shouldRewritePersistedDraft(rawPersistedData, cleaned)) return
          queueMicrotask(() => {
            store.setState({ data: cleaned })
          })
        },
      }),
    )
  } else {
    store = create<FormDraftStore<T>>(initializer)
  }

  draftStores[formId] = store as StoreApi<FormDraftStore<object>>
  return store
}

export function onDraftStoreHydrated(
  store: StoreApi<FormDraftStore<object>>,
  mode: DraftMode,
  cb: () => void,
): () => void {
  if (mode !== 'persist') {
    cb()
    return () => undefined
  }
  const api = store as StoreApi<FormDraftStore<object>> & PersistApi
  if (api.persist?.hasHydrated()) {
    cb()
    return () => undefined
  }
  return api.persist?.onFinishHydration(cb) ?? (() => undefined)
}

export function useDraftData<T extends object>(
  formId: string,
  options?: Pick<CreateDraftStoreOptions, 'mode' | 'schema'>,
): Partial<T> {
  const store = getOrCreateDraftStore<T>({ formId, ...options })
  return useSyncExternalStore(
    store.subscribe,
    () => store.getState().data,
    () => store.getState().data,
  )
}

export function useDraftStoreMethods<T extends object>(
  formId: string,
  options?: Pick<CreateDraftStoreOptions, 'mode' | 'schema'>,
): FormDraftStoreMethods<T> {
  const store = getOrCreateDraftStore<T>({ formId, ...options })
  // Métodos do zustand são estáveis; memoiza o envelope para não invalidar useCallback/useMemo.
  return useMemo(() => {
    const { setAll, setField, reset } = store.getState()
    return { setAll, setField, reset }
  }, [store])
}
