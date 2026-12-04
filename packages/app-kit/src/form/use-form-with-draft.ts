import { usePreferencesStore } from '@cristian-israel/ilumea_ui'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useForm, type DefaultValues, type UseFormProps, type UseFormReturn } from 'react-hook-form'
import type { StoreApi } from 'zustand'
import type { ZodTypeAny } from 'zod'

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
  /** Override da preferência global `clearDraftOnSubmit`. `false` preserva o rascunho no submit (ex.: filtros). */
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
  clearDraftOnSubmit,
  ...useFormProps
}: UseFormWithDraftOptions<T>): UseFormWithDraftResult<T> {
  const storeOptions = { mode: draftMode, schema: draftSchema }
  const defaults = (useFormProps.defaultValues ?? {}) as DefaultValues<T>
  const defaultsRef = useRef(defaults)
  defaultsRef.current = defaults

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
          const shouldClear =
            clearDraftOnSubmit ?? usePreferencesStore.getState().preferences.clearDraftOnSubmit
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
    [clearDraftOnSubmit, discardDraft, draft, form],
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
