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

import type { DraftFormCatalogEntry } from '../form/draft-form-registry'

type DraftFormsPreferencesModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  draftForms: DraftFormCatalogEntry[]
}

export function DraftFormsPreferencesModal({
  open,
  onOpenChange,
  draftForms,
}: DraftFormsPreferencesModalProps) {
  const preferences = usePreferencesStore((state) => state.preferences)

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
              Abra um formulário com rascunho para ele aparecer aqui.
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
                        <Badge variant={hasOverride ? 'secondary' : 'outline'}>
                          {hasOverride ? 'Personalizado' : 'Padrão'}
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

        <DialogFooter>
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
