import {
  resolveClearDraftOnSubmit,
  usePreferencesStore,
} from '@cristian-israel/ilumea_ui'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useForm, type DefaultValues, type UseFormProps, type UseFormReturn } from 'react-hook-form'
import type { StoreApi } from 'zustand'
import type { ZodTypeAny } from 'zod'

import { registerDraftForm } from './draft-form-registry'
import {
  getOrCreateDraftStore,
  onDraftStoreHydrated,
  useDraftData,
  useDraftStoreMethods,
  type DraftMode,
  type FormDraftStore,
  type FormDraftStoreMethods,
} from './draft-store-factory'

export type UseFormWithDraftResult<T extends object> = {
  form: UseFormReturn<T>
  draftData: Partial<T>
  draftStore: StoreApi<FormDraftStore<T>> | null
  draftStoreMethods: FormDraftStoreMethods<T>
  clearAll: () => void
}

export type UseFormWithDraftOptions<T extends object> = UseFormProps<T> & {
  formId: string
  /** default true — false usa só useForm, sem sync de rascunho */
  draft?: boolean
  draftMode?: DraftMode
  draftSchema?: ZodTypeAny
  excludeFields?: (keyof T)[]
  /**
   * Chave estável para preferências / catálogo.
   * Default: `formId`. Em edit com id na chave, passe a base sem o id.
   */
  draftKey?: string
  /** Rótulo humano no catálogo de Preferências. Fallback: `draftKey`. */
  draftLabel?: string
  /**
   * Default de produto do form (independente do global).
   * Filtros: `false` (mantém após Aplicar).
   * Alias legado: `clearDraftOnSubmit`.
   */
  clearDraftOnSubmitDefault?: boolean
  /**
   * @deprecated Prefira `clearDraftOnSubmitDefault`. Mantido como alias.
   * Default de produto do form; override do usuário e global vêm depois na resolução.
   */
  clearDraftOnSubmit?: boolean
}

function shouldKeepDraftValue(value: unknown): boolean {
  return value !== undefined && value !== null && value !== ''
}

export function useFormWithDraft<T extends object>({
  formId,
  draft = true,
  draftMode = 'cache',
  draftSchema,
  excludeFields = [],
  draftKey: draftKeyProp,
  draftLabel,
  clearDraftOnSubmitDefault,
  clearDraftOnSubmit,
  ...useFormProps
}: UseFormWithDraftOptions<T>): UseFormWithDraftResult<T> {
  const storeOptions = { mode: draftMode, schema: draftSchema }
  const defaults = (useFormProps.defaultValues ?? {}) as DefaultValues<T>
  const defaultsRef = useRef(defaults)
  defaultsRef.current = defaults

  const draftKey = (draftKeyProp ?? formId).trim() || formId
  const formDefault =
    typeof clearDraftOnSubmitDefault === 'boolean'
      ? clearDraftOnSubmitDefault
      : typeof clearDraftOnSubmit === 'boolean'
        ? clearDraftOnSubmit
        : undefined

  const form = useForm<T>({
    ...useFormProps,
    defaultValues: defaults,
  })

  // Hooks sempre (regras do React); com draft=false só não sincronizamos.
  const draftStore = getOrCreateDraftStore<T>({ formId, ...storeOptions })
  const draftData = useDraftData<T>(formId, storeOptions)
  const draftStoreMethods = useDraftStoreMethods<T>(formId, storeOptions)

  const shouldSync = (key: keyof T) => !excludeFields.includes(key)
  const syncingRef = useRef(false)
  const restoredRef = useRef(false)
  const [hydrated, setHydrated] = useState(!draft || draftMode !== 'persist')

  useEffect(() => {
    if (!draft) return
    registerDraftForm({
      draftKey,
      label: draftLabel,
      clearDraftOnSubmitDefault: formDefault,
    })
  }, [draft, draftKey, draftLabel, formDefault])

  useEffect(() => {
    if (!draft) {
      setHydrated(true)
      restoredRef.current = true
      return
    }
    return onDraftStoreHydrated(draftStore as never, draftMode, () => setHydrated(true))
  }, [draft, draftStore, draftMode])

  useEffect(() => {
    if (!draft || !hydrated || restoredRef.current) return

    if (draftData && Object.keys(draftData).length > 0) {
      form.reset({ ...defaultsRef.current, ...draftData } as DefaultValues<T>)
    }

    restoredRef.current = true
    syncingRef.current = true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, hydrated, draftData, form])

  useEffect(() => {
    if (!draft || !hydrated) return

    const subscription = form.watch((values) => {
      if (!syncingRef.current || !restoredRef.current) return

      const filteredValues = Object.fromEntries(
        Object.entries(values).filter(([key, value]) => {
          if (!shouldSync(key as keyof T)) return false
          return shouldKeepDraftValue(value)
        }),
      ) as Partial<T>
      draftStoreMethods.setAll(filteredValues)
    })
    return () => subscription.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, hydrated, form])

  const discardDraft = useCallback(() => {
    if (!draft) return
    syncingRef.current = false
    draftStoreMethods.reset()
  }, [draft, draftStoreMethods])

  const clearAll = useCallback(() => {
    discardDraft()
    form.reset(defaultsRef.current)
    if (draft) syncingRef.current = true
  }, [discardDraft, draft, form])

  const handleSubmit = useCallback<typeof form.handleSubmit>(
    (onValid, onInvalid) => {
      return form.handleSubmit(
        async (data, event) => {
          const preferences = usePreferencesStore.getState().preferences
          const shouldClear = resolveClearDraftOnSubmit(draftKey, formDefault, preferences)
          if (!draft || !shouldClear) {
            return onValid(data, event)
          }

          const result = await onValid(data, event)
          discardDraft()
          try {
            form.reset(defaultsRef.current)
          } finally {
            syncingRef.current = true
          }
          return result
        },
        onInvalid,
      )
    },
    [discardDraft, draft, draftKey, form, formDefault],
  )

  // Evita objeto `form` novo a cada render (quebra deps de useEffect que listam `form`).
  const formWithDraft = useMemo(
    () => ({ ...form, handleSubmit }),
    [form, handleSubmit],
  )

  return {
    form: formWithDraft,
    draftData: draft ? draftData : ({} as Partial<T>),
    draftStore: draft ? draftStore : null,
    draftStoreMethods,
    clearAll,
  }
}
