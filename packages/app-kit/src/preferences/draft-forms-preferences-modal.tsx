import {
  Badge,
  Button,
  DialogFooter,
  EmptyState,
  EmptyStateAction,
  FieldError,
  Input,
  Label,
  Separator,
  Switch,
  iconClassName,
  resolveClearDraftOnSubmit,
  usePreferencesStore,
  useUIStore,
} from '@cristian-israel/ilumea_ui'
import { FileText, Loader2, RotateCcw, Search, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { useConfirmDialog } from '../actions/confirm-dialog'
import { cn } from '../lib/cn'
import type { PermissionRequirement } from '../permissions/types'

export const DRAFT_FORMS_PREFERENCES_MODAL_ID = 'preferences-draft-forms'

export type DraftFormPreferenceItem = {
  draftKey: string
  label: string
  /** Default de produto do form (ex.: filtros = false). Ausente = herda global. */
  clearDraftOnSubmitDefault?: boolean
  /** Permissão opcional avaliada via PermissionsProvider, quando presente. */
  permission?: PermissionRequirement
}

type BeforeCloseHandle = {
  current: () => boolean | Promise<boolean>
}

type DraftFormsPreferencesModalContentProps = {
  draftForms: readonly DraftFormPreferenceItem[]
  beforeCloseHandle: BeforeCloseHandle
  onDismiss: () => void
}

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function hasMapDiffForForms(
  initial: Record<string, boolean>,
  current: Record<string, boolean>,
  draftForms: readonly DraftFormPreferenceItem[],
): boolean {
  for (const entry of draftForms) {
    const initialHas = entry.draftKey in initial
    const currentHas = entry.draftKey in current
    if (initialHas !== currentHas) return true
    if (initialHas && initial[entry.draftKey] !== current[entry.draftKey]) return true
  }
  return false
}

function DraftFormsPreferencesModalContent({
  draftForms,
  beforeCloseHandle,
  onDismiss,
}: DraftFormsPreferencesModalContentProps) {
  const preferences = usePreferencesStore((state) => state.preferences)
  const setPreferences = usePreferencesStore((state) => state.setPreferences)
  const { confirm } = useConfirmDialog()

  const [initialOverrides] = useState<Record<string, boolean>>(() => ({
    ...usePreferencesStore.getState().preferences.clearDraftOnSubmitByForm,
  }))
  const [draftOverrides, setDraftOverrides] = useState<Record<string, boolean>>(() => ({
    ...initialOverrides,
  }))
  const [query, setQuery] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const confirmingDiscardRef = useRef(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const filteredDraftForms = useMemo(() => {
    const normalizedQuery = normalizeSearchText(query)
    if (!normalizedQuery) return draftForms
    return draftForms.filter((entry) =>
      normalizeSearchText(entry.label).includes(normalizedQuery),
    )
  }, [draftForms, query])

  const draftPreferences = useMemo(
    () => ({
      ...preferences,
      clearDraftOnSubmitByForm: draftOverrides,
    }),
    [preferences, draftOverrides],
  )

  const overrideCount = useMemo(
    () =>
      draftForms.reduce(
        (acc, entry) => (entry.draftKey in draftOverrides ? acc + 1 : acc),
        0,
      ),
    [draftForms, draftOverrides],
  )

  const isDirty = useMemo(
    () => hasMapDiffForForms(initialOverrides, draftOverrides, draftForms),
    [initialOverrides, draftOverrides, draftForms],
  )

  const canClose = useCallback(async (): Promise<boolean> => {
    if (isSaving || confirmingDiscardRef.current) return false
    if (!isDirty) return true

    confirmingDiscardRef.current = true
    try {
      return await confirm({
        title: 'Descartar alterações?',
        description:
          'Existem alterações não salvas nas preferências de rascunho. Se sair agora, elas serão perdidas.',
        confirmLabel: 'Descartar',
        destructive: true,
      })
    } finally {
      confirmingDiscardRef.current = false
    }
  }, [confirm, isDirty, isSaving])

  useEffect(() => {
    beforeCloseHandle.current = canClose
  }, [beforeCloseHandle, canClose])

  const handleCancel = useCallback(async () => {
    const allowed = await canClose()
    if (allowed) {
      onDismiss()
    }
  }, [canClose, onDismiss])

  const handleToggle = useCallback((draftKey: string, checked: boolean) => {
    setSaveError(null)
    setDraftOverrides((prev) => ({
      ...prev,
      [draftKey]: checked,
    }))
  }, [])

  const handleRestoreItem = useCallback((draftKey: string) => {
    setSaveError(null)
    setDraftOverrides((prev) => {
      if (!(draftKey in prev)) return prev
      const next = { ...prev }
      delete next[draftKey]
      return next
    })
  }, [])

  const handleResetAll = useCallback(() => {
    if (overrideCount === 0 || isSaving) return
    setSaveError(null)
    setDraftOverrides((prev) => {
      const next = { ...prev }
      for (const entry of draftForms) {
        delete next[entry.draftKey]
      }
      return next
    })
  }, [draftForms, isSaving, overrideCount])

  const handleSave = useCallback(async () => {
    if (!isDirty || isSaving) return
    setIsSaving(true)
    setSaveError(null)
    try {
      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, 150)
      })
      const latest = { ...usePreferencesStore.getState().preferences.clearDraftOnSubmitByForm }
      for (const entry of draftForms) {
        if (entry.draftKey in draftOverrides) {
          latest[entry.draftKey] = draftOverrides[entry.draftKey]!
        } else {
          delete latest[entry.draftKey]
        }
      }
      setPreferences({ clearDraftOnSubmitByForm: latest })
      onDismiss()
    } catch {
      setSaveError('Não foi possível salvar as preferências. Tente novamente.')
    } finally {
      setIsSaving(false)
    }
  }, [draftForms, draftOverrides, isDirty, isSaving, onDismiss, setPreferences])

  const hasSearch = query.trim().length > 0

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {draftForms.length > 0 ? (
        <div className="flex shrink-0 flex-col gap-2">
          <div className="relative">
            <Search
              className={cn(
                iconClassName.sm,
                'pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground',
              )}
              aria-hidden
            />
            <Input
              ref={searchInputRef}
              type="text"
              value={query}
              disabled={isSaving}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Pesquisar formulário…"
              aria-label="Pesquisar formulário"
              className={cn('pl-9', hasSearch && 'pr-9')}
            />
            {hasSearch ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                disabled={isSaving}
                aria-label="Limpar busca"
                className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => {
                  setQuery('')
                  searchInputRef.current?.focus()
                }}
              >
                <X className={iconClassName.xs} aria-hidden />
              </Button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-caption text-muted-foreground tabular-nums">
            <span>
              {hasSearch
                ? `${filteredDraftForms.length} de ${draftForms.length} ${draftForms.length === 1 ? 'formulário' : 'formulários'}`
                : `${draftForms.length} ${draftForms.length === 1 ? 'formulário' : 'formulários'}`}
              {overrideCount > 0
                ? ` · ${overrideCount} ${overrideCount === 1 ? 'alterado' : 'alterados'}`
                : ''}
            </span>
            {isDirty ? (
              <span className="font-medium text-warning-subtle-foreground">
                Alterações não salvas
              </span>
            ) : null}
          </div>
        </div>
      ) : null}

      <Separator />

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain -mx-1 px-1 py-0.5">
        {draftForms.length === 0 ? (
          <EmptyState
            icon={<FileText className={iconClassName.lg} aria-hidden />}
            title="Nenhum formulário disponível"
            description="Os formulários com suporte a rascunho aparecerão aqui."
          />
        ) : filteredDraftForms.length === 0 ? (
          <EmptyState
            icon={<Search className={iconClassName.lg} aria-hidden />}
            title="Nenhum formulário encontrado"
            description={`Nenhum formulário corresponde a “${query.trim()}”.`}
            action={
              <EmptyStateAction
                type="button"
                variant="outline"
                disabled={isSaving}
                onClick={() => {
                  setQuery('')
                  searchInputRef.current?.focus()
                }}
              >
                Limpar busca
              </EmptyStateAction>
            }
          />
        ) : (
          <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {filteredDraftForms.map((entry) => {
              const hasOverride = entry.draftKey in draftOverrides
              const effective = resolveClearDraftOnSubmit(
                entry.draftKey,
                entry.clearDraftOnSubmitDefault,
                draftPreferences,
              )
              const switchId = `pref-clear-draft-${entry.draftKey}`

              return (
                <li
                  key={entry.draftKey}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5 transition-colors',
                    hasOverride
                      ? 'bg-surface-inset'
                      : 'bg-surface-inset/45 hover:bg-surface-inset/80',
                  )}
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <Label
                      htmlFor={switchId}
                      className={cn(
                        'block truncate',
                        isSaving ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                      )}
                      title={entry.label}
                    >
                      {entry.label}
                    </Label>

                    <div className="flex min-h-control-xs flex-wrap items-center gap-1.5">
                      <Badge
                        variant={hasOverride ? 'warning' : 'outline'}
                        className="shrink-0"
                      >
                        {hasOverride ? 'Alterado' : 'Padrão'}
                      </Badge>
                      {hasOverride ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isSaving}
                          className="h-control-xs gap-1 px-1.5 text-caption text-muted-foreground hover:text-foreground"
                          onClick={() => handleRestoreItem(entry.draftKey)}
                        >
                          <RotateCcw className={iconClassName.xs} aria-hidden />
                          Voltar ao padrão
                        </Button>
                      ) : null}
                    </div>
                  </div>

                  <Switch
                    id={switchId}
                    checked={effective}
                    disabled={isSaving}
                    onCheckedChange={(checked) => handleToggle(entry.draftKey, checked)}
                  />
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <Separator />

      <div className="flex shrink-0 flex-col gap-2">
        {saveError ? <FieldError>{saveError}</FieldError> : null}
        <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={overrideCount === 0 || isSaving}
            onClick={handleResetAll}
            className="w-full sm:w-auto"
          >
            <RotateCcw className={iconClassName.sm} aria-hidden />
            Resetar todos ao padrão
          </Button>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSaving}
              onClick={() => void handleCancel()}
              className="w-full sm:w-auto"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!isDirty || isSaving}
              aria-busy={isSaving || undefined}
              onClick={() => void handleSave()}
              className="w-full sm:w-auto"
            >
              {isSaving ? (
                <>
                  <Loader2
                    className={cn(iconClassName.sm, 'animate-spin motion-reduce:animate-none')}
                    aria-hidden
                  />
                  Salvando…
                </>
              ) : (
                'Salvar'
              )}
            </Button>
          </div>
        </DialogFooter>
      </div>
    </div>
  )
}

export function closeDraftFormsPreferencesModal() {
  useUIStore.getState().closeModal(DRAFT_FORMS_PREFERENCES_MODAL_ID)
}

export function openDraftFormsPreferencesModal({
  draftForms,
}: {
  draftForms: readonly DraftFormPreferenceItem[]
}) {
  const beforeCloseHandle: BeforeCloseHandle = { current: () => true }

  useUIStore.getState().openModal({
    id: DRAFT_FORMS_PREFERENCES_MODAL_ID,
    title: 'Rascunhos por formulário',
    description:
      'Quando ativo, o rascunho salvo do formulário é limpo automaticamente ao enviar. Quando desativado, os dados preenchidos permanecem salvos.',
    size: 'xl',
    draggable: true,
    contentClassName: 'flex flex-col overflow-hidden p-1 -m-1',
    beforeClose: () => beforeCloseHandle.current(),
    content: (
      <DraftFormsPreferencesModalContent
        draftForms={draftForms}
        beforeCloseHandle={beforeCloseHandle}
        onDismiss={closeDraftFormsPreferencesModal}
      />
    ),
  })
}
