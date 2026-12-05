import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Label,
  Switch,
  clearClearDraftOnSubmitForForm,
  resolveClearDraftOnSubmit,
  setClearDraftOnSubmitForForm,
  toast,
  toastPositions,
  useIsMobileViewport,
  usePreferencesStore,
  type PreferencesMode,
  type TableDensity,
  type ToastPosition,
} from '@cristian-israel/ilumea_ui'

import { useDraftFormCatalog } from '../form/draft-form-registry'

const modeOptions: { id: PreferencesMode; label: string; hint: string }[] = [
  { id: 'system', label: 'Sistema', hint: 'Segue o sistema operacional' },
  { id: 'light', label: 'Claro', hint: 'Fundo claro' },
  { id: 'dark', label: 'Escuro', hint: 'Fundo escuro' },
]

const densityOptions: { id: TableDensity; label: string }[] = [
  { id: 'comfortable', label: 'Confortável' },
  { id: 'compact', label: 'Compacta' },
]

const toastLabels: Record<ToastPosition, string> = {
  'top-left': 'Superior esquerdo',
  'top-center': 'Superior centro',
  'top-right': 'Superior direito',
  'bottom-left': 'Inferior esquerdo',
  'bottom-center': 'Inferior centro',
  'bottom-right': 'Inferior direito',
}

export type PreferencesPanelSections = {
  /** Tema claro / escuro / sistema. Default true. */
  theme?: boolean
  /** Posição dos toasts. Default true. */
  toasts?: boolean
  /** Limpar rascunho no submit. Default true. */
  behavior?: boolean
  /** Densidade e grade da DataTable. Default true — desligue em apps sem tabela. */
  tables?: boolean
}

export type PreferencesPanelProps = {
  sections?: PreferencesPanelSections
}

const defaultSections: Required<PreferencesPanelSections> = {
  theme: true,
  toasts: true,
  behavior: true,
  tables: true,
}

function sectionsBlurb(sections: Required<PreferencesPanelSections>): string {
  const parts: string[] = []
  if (sections.theme) parts.push('aparência')
  if (sections.toasts) parts.push('toasts')
  if (sections.behavior) parts.push('formulários')
  if (sections.tables) parts.push('tabelas')
  if (parts.length === 0) return 'As escolhas ficam neste navegador.'
  const head = parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(', ')} e ${parts.at(-1)}`
  return `${head.charAt(0).toUpperCase()}${head.slice(1)}. As escolhas ficam neste navegador.`
}

export function PreferencesPanel({ sections: sectionsProp }: PreferencesPanelProps) {
  const sections = { ...defaultSections, ...sectionsProp }
  const preferences = usePreferencesStore((state) => state.preferences)
  const setPreferences = usePreferencesStore((state) => state.setPreferences)
  const draftForms = useDraftFormCatalog()
  const isMobile = useIsMobileViewport()

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div>
        <h1 className="font-heading text-title font-medium">Preferências</h1>
        <p className="text-body text-muted-foreground">{sectionsBlurb(sections)}</p>
      </div>

      {sections.theme ? (
      <Card>
        <CardHeader>
          <CardTitle>Tema</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {modeOptions.map((option) => (
            <Button
              key={option.id}
              type="button"
              size="sm"
              variant={preferences.mode === option.id ? 'default' : 'outline'}
              aria-pressed={preferences.mode === option.id}
              onClick={(event) => setPreferences({ mode: option.id }, { transitionOrigin: event })}
            >
              {option.label}
            </Button>
          ))}
          <p className="w-full text-caption text-muted-foreground">
            {modeOptions.find((option) => option.id === preferences.mode)?.hint}
          </p>
        </CardContent>
      </Card>
      ) : null}

      {sections.toasts ? (
      <Card>
        <CardHeader>
          <CardTitle>{isMobile ? 'Toasts' : 'Posição dos toasts'}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {isMobile ? (
            <p className="text-caption text-muted-foreground">
              No celular os toasts ficam sempre no topo, ao centro. A posição só vale no desktop.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {toastPositions.map((position) => (
                <Button
                  key={position}
                  type="button"
                  size="sm"
                  variant={preferences.toastPosition === position ? 'default' : 'outline'}
                  aria-pressed={preferences.toastPosition === position}
                  onClick={() => setPreferences({ toastPosition: position })}
                >
                  {toastLabels[position]}
                </Button>
              ))}
            </div>
          )}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="w-fit"
            onClick={() => toast.success('Toast de teste')}
          >
            Testar toast
          </Button>
        </CardContent>
      </Card>
      ) : null}

      {sections.behavior ? (
      <Card>
        <CardHeader>
          <CardTitle>Comportamento</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Switch
                id="pref-clear-draft"
                checked={preferences.clearDraftOnSubmit}
                onCheckedChange={(checked) => setPreferences({ clearDraftOnSubmit: checked })}
              />
              <Label htmlFor="pref-clear-draft">Limpar rascunho no submit</Label>
            </div>
            <p className="text-caption text-muted-foreground">
              Padrão para formulários sem regra própria. Filtros e overrides por formulário podem
              diferir.
            </p>
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-3">
            <p className="text-label font-medium text-foreground">Por formulário</p>
            {draftForms.length === 0 ? (
              <p className="text-caption text-muted-foreground">
                Abra um formulário com rascunho para ele aparecer aqui.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {draftForms.map((entry) => {
                  const hasOverride = entry.draftKey in preferences.clearDraftOnSubmitByForm
                  const effective = resolveClearDraftOnSubmit(
                    entry.draftKey,
                    entry.clearDraftOnSubmitDefault,
                    preferences,
                  )
                  const switchId = `pref-clear-draft-${entry.draftKey}`
                  return (
                    <li key={entry.draftKey} className="flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Label htmlFor={switchId} className="truncate">
                              {entry.label}
                            </Label>
                            <Badge variant={hasOverride ? 'secondary' : 'outline'}>
                              {hasOverride ? 'Personalizado' : 'Padrão'}
                            </Badge>
                          </div>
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
                          className="w-fit"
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
        </CardContent>
      </Card>
      ) : null}

      {sections.tables ? (
      <Card>
        <CardHeader>
          <CardTitle>Tabelas</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {densityOptions.map((option) => (
              <Button
                key={option.id}
                type="button"
                size="sm"
                variant={preferences.tableDensity === option.id ? 'default' : 'outline'}
                aria-pressed={preferences.tableDensity === option.id}
                onClick={() => setPreferences({ tableDensity: option.id })}
              >
                {option.label}
              </Button>
            ))}
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Switch
                id="pref-grid-vertical"
                checked={preferences.tableGridVertical}
                onCheckedChange={(checked) => setPreferences({ tableGridVertical: checked })}
              />
              <Label htmlFor="pref-grid-vertical">Linhas verticais</Label>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                id="pref-grid-horizontal"
                checked={preferences.tableGridHorizontal}
                onCheckedChange={(checked) => setPreferences({ tableGridHorizontal: checked })}
              />
              <Label htmlFor="pref-grid-horizontal">Linhas horizontais</Label>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                id="pref-column-layout"
                checked={preferences.tableColumnLayout === 'stable'}
                onCheckedChange={(checked) =>
                  setPreferences({ tableColumnLayout: checked ? 'stable' : 'auto' })
                }
              />
              <Label htmlFor="pref-column-layout">Larguras estáveis ao paginar</Label>
            </div>
          </div>
          <p className="text-caption text-muted-foreground">
            Densidade, grade e larguras valem para todas as tabelas. Larguras estáveis evitam salto ao
            paginar; com muitas colunas a tabela rola na horizontal. Padrão: confortável, só linhas
            verticais, larguras estáveis desligadas.
          </p>
        </CardContent>
      </Card>
      ) : null}
    </div>
  )
}
