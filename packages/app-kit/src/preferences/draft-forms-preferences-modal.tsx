import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Switch,
  clearClearDraftOnSubmitForForm,
  resolveClearDraftOnSubmit,
  setClearDraftOnSubmitForForm,
  usePreferencesStore,
} from '@cristian-israel/ilumea_ui'

import type { PermissionRequirement } from '../permissions/types'

export type DraftFormPreferenceItem = {
  draftKey: string
  label: string
  /** Default de produto do form (ex.: filtros = false). Ausente = herda global. */
  clearDraftOnSubmitDefault?: boolean
  /** Permissão opcional avaliada via PermissionsProvider, quando presente. */
  permission?: PermissionRequirement
}

type DraftFormsPreferencesModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  draftForms: readonly DraftFormPreferenceItem[]
}

export function DraftFormsPreferencesModal({
  open,
  onOpenChange,
  draftForms,
}: DraftFormsPreferencesModalProps) {
  const preferences = usePreferencesStore((state) => state.preferences)
  const setPreferences = usePreferencesStore((state) => state.setPreferences)

  const overrideCount = draftForms.reduce(
    (acc, entry) => (entry.draftKey in preferences.clearDraftOnSubmitByForm ? acc + 1 : acc),
    0,
  )

  const handleResetAll = () => {
    if (overrideCount === 0) return
    const next = { ...preferences.clearDraftOnSubmitByForm }
    for (const entry of draftForms) {
      delete next[entry.draftKey]
    }
    setPreferences({ clearDraftOnSubmitByForm: next })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md" draggable={false}>
        <DialogHeader>
          <DialogTitle>Rascunhos por formulário</DialogTitle>
          <DialogDescription>
            Quando ativo, o rascunho salvo do formulário é limpo automaticamente ao enviar. Quando
            desativado, os dados preenchidos permanecem salvos.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto pr-1">
          {draftForms.length === 0 ? (
            <p className="text-caption text-muted-foreground">
              Nenhum formulário disponível.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {draftForms.map((entry) => {
                const hasOverride = entry.draftKey in preferences.clearDraftOnSubmitByForm
                const effective = resolveClearDraftOnSubmit(
                  entry.draftKey,
                  entry.clearDraftOnSubmitDefault,
                  preferences,
                )
                const switchId = `pref-clear-draft-${entry.draftKey}`
                return (
                  <li
                    key={entry.draftKey}
                    className="flex flex-col gap-2 rounded-md border border-border px-3 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                        <Label htmlFor={switchId} className="truncate">
                          {entry.label}
                        </Label>
                        <Badge variant={hasOverride ? 'warning' : 'info'}>
                          {hasOverride ? 'Alterado' : 'Padrão'}
                        </Badge>
                      </div>
                      <Switch
                        id={switchId}
                        checked={effective}
                        onCheckedChange={(checked) =>
                          setClearDraftOnSubmitForForm(entry.draftKey, checked)
                        }
                      />
                    </div>
                    {hasOverride ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-auto w-fit px-0 py-0 text-caption text-muted-foreground hover:bg-transparent hover:text-foreground"
                        onClick={() => clearClearDraftOnSubmitForForm(entry.draftKey)}
                      >
                        Voltar ao padrão
                      </Button>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <DialogFooter className="flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={overrideCount === 0}
            onClick={handleResetAll}
          >
            Resetar todos ao padrão
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
