import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Label,
  Switch,
  toast,
  toastPositions,
  useIsMobileViewport,
  usePreferencesStore,
  type PreferencesMode,
  type TableDensity,
  type ToastPosition,
} from '@cristian-israel/ilumea_ui'
import { RefreshCw } from 'lucide-react'
import { useEffect, useMemo } from 'react'

import { useOptionalAppUpdate } from '../app-update/app-update-provider'
import { formatBuildLabel, shortBuildId } from '../app-update/version-utils'
import { useOptionalPermissions } from '../permissions/permissions-provider'
import {
  closeDraftFormsPreferencesModal,
  openDraftFormsPreferencesModal,
  type DraftFormPreferenceItem,
} from './draft-forms-preferences-modal'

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
  /** Card de versão e verificação manual de atualização (quando metadados de build existem). Default true. */
  version?: boolean
}

export type PreferencesPanelProps = {
  sections?: PreferencesPanelSections
  /** Catálogo explícito de formulários com rascunho fornecido pelo projeto. */
  draftForms?: readonly DraftFormPreferenceItem[]
}

const defaultSections: Required<PreferencesPanelSections> = {
  theme: true,
  toasts: true,
  behavior: true,
  tables: true,
  version: true,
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

export function PreferencesPanel({ sections: sectionsProp, draftForms }: PreferencesPanelProps) {
  const sections = { ...defaultSections, ...sectionsProp }
  const preferences = usePreferencesStore((state) => state.preferences)
  const setPreferences = usePreferencesStore((state) => state.setPreferences)
  const permissions = useOptionalPermissions()
  const appUpdate = useOptionalAppUpdate()
  const isMobile = useIsMobileViewport()

  const handleManualVersionCheck = async () => {
    if (!appUpdate) return
    const remote = await appUpdate.checkNow({ force: true })
    if (!remote) {
      toast.error('Não foi possível consultar o manifesto de versão agora.')
      return
    }
    if (appUpdate.current && remote.buildId !== appUpdate.current.buildId) {
      toast.warning('Nova versão encontrada! Clique em Atualizar agora quando desejar.')
      return
    }
    toast.info('Você já está na versão mais recente.')
  }

  useEffect(() => {
    return () => {
      closeDraftFormsPreferencesModal()
    }
  }, [])

  const visibleDraftForms = useMemo<DraftFormPreferenceItem[]>(() => {
    if (!draftForms || draftForms.length === 0) return []
    const byKey = new Map<string, DraftFormPreferenceItem>()
    for (const raw of draftForms) {
      const draftKey = raw.draftKey.trim()
      if (!draftKey) continue
      if (raw.permission && permissions && !permissions.hasPermission(raw.permission)) {
        continue
      }
      const label = raw.label.trim() || draftKey
      byKey.set(draftKey, {
        draftKey,
        label,
        clearDraftOnSubmitDefault: raw.clearDraftOnSubmitDefault,
        permission: raw.permission,
      })
    }
    return Array.from(byKey.values()).sort((a, b) =>
      a.label.localeCompare(b.label, 'pt-BR', { sensitivity: 'base' }),
    )
  }, [draftForms, permissions])

  const overrideCount = visibleDraftForms.reduce(
    (acc, entry) => (entry.draftKey in preferences.clearDraftOnSubmitByForm ? acc + 1 : acc),
    0,
  )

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
          <CardTitle>Rascunhos (formulários)</CardTitle>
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
              Quando ativo, o rascunho é limpo ao enviar formulários sem regra própria. Filtros e
              configurações individuais podem diferir.
            </p>
          </div>

          {visibleDraftForms.length > 0 ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                <div className="flex flex-col gap-0.5">
                  <p className="text-label font-medium text-foreground">Por formulário</p>
                  <p className="text-caption text-muted-foreground">
                    {overrideCount > 0
                      ? `${visibleDraftForms.length} ${visibleDraftForms.length === 1 ? 'formulário' : 'formulários'} (${overrideCount} ${overrideCount === 1 ? 'alterado' : 'alterados'}).`
                      : `${visibleDraftForms.length} ${visibleDraftForms.length === 1 ? 'formulário disponível' : 'formulários disponíveis'}.`}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openDraftFormsPreferencesModal({ draftForms: visibleDraftForms })}
                >
                  Configurar formulários
                </Button>
              </div>
            </>
          ) : null}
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

      {sections.version && appUpdate && (appUpdate.current || appUpdate.hasUpdate) ? (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0">
            <CardTitle>Versão do sistema</CardTitle>
            {appUpdate.hasUpdate ? <Badge variant="warning">Atualização disponível</Badge> : null}
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-muted-foreground">
              {appUpdate.current ? (
                <span>
                  Em execução:{' '}
                  <strong className="font-mono font-medium text-foreground">
                    {formatBuildLabel(appUpdate.current)}
                  </strong>
                </span>
              ) : null}
              {appUpdate.hasUpdate && appUpdate.remote ? (
                <span>
                  Nova build:{' '}
                  <strong className="font-mono font-medium text-warning-subtle-foreground">
                    {shortBuildId(appUpdate.remote.buildId)}
                  </strong>
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {appUpdate.hasUpdate ? (
                <Button type="button" size="sm" onClick={() => appUpdate.reloadApp()}>
                  <RefreshCw className="size-4" />
                  Atualizar agora
                </Button>
              ) : null}
              <Button
                type="button"
                size="sm"
                variant={appUpdate.hasUpdate ? 'outline' : 'secondary'}
                disabled={appUpdate.isChecking}
                onClick={() => void handleManualVersionCheck()}
              >
                <RefreshCw className={appUpdate.isChecking ? 'size-4 motion-safe:animate-spin' : 'size-4'} />
                Verificar atualização
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}
