import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Switch,
  toast,
} from '@cristian-israel/ilumea_ui'
import { BellRing, Radio, RefreshCw, RotateCcw, Users } from 'lucide-react'
import { useState } from 'react'

import { useOptionalAppUpdate } from '../app-update/app-update-provider'
import { formatBuildLabel, shortBuildId } from '../app-update/version-utils'
import { Can } from '../permissions/can'
import { formatSystemAudienceCaption } from '../system/system-audience'
import { openReleaseNoteFormModal } from './release-note-form-modal'
import { openReleaseNoteModal } from './release-note-modal'
import type {
  SystemForceReloadResult,
  SystemReleaseNoteItem,
  SystemReleaseNotesAdapter,
  SystemUpdateAudience,
  SystemUpdatePanelProps,
} from './types'

function formatWhen(value?: string | null) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleString('pt-BR')
}

function BuildCard() {
  const appUpdate = useOptionalAppUpdate()
  if (!appUpdate) return null

  const currentLabel = formatBuildLabel(appUpdate.current) || 'Modo desenvolvimento'
  const hasUpdate = Boolean(appUpdate.hasUpdate)

  const checkNow = async () => {
    const remote = await appUpdate.checkNow({ force: true })
    if (!remote) {
      toast.error('Não foi possível consultar /version.json neste momento.')
      return
    }
    if (appUpdate.current && remote.buildId !== appUpdate.current.buildId) {
      toast.warning('Nova build detectada no servidor.')
      return
    }
    toast.info('Esta aba já está na build mais recente publicada.')
  }

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2 space-y-0">
        <div className="space-y-1">
          <CardTitle>Build desta sessão</CardTitle>
          <CardDescription>
            Versão carregada neste navegador e manifesto estático /version.json.
          </CardDescription>
        </div>
        {hasUpdate ? (
          <Badge variant="warning">Atualização pendente</Badge>
        ) : (
          <Badge variant="secondary">Sincronizada</Badge>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-caption">
        <div className="grid gap-1 rounded-lg border border-border bg-surface-inset p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Versão ativa:</span>
            <span className="font-mono font-medium text-foreground">{currentLabel}</span>
          </div>
          {appUpdate.current?.builtAt ? (
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Compilada em:</span>
              <span className="font-mono text-foreground">{formatWhen(appUpdate.current.builtAt)}</span>
            </div>
          ) : null}
          {hasUpdate && appUpdate.remote ? (
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Nova build detectada:</span>
              <span className="font-mono font-medium text-warning-subtle-foreground">
                {shortBuildId(appUpdate.remote.buildId)}
              </span>
            </div>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={appUpdate.isChecking}
            onClick={() => void checkNow()}
          >
            <RefreshCw className={appUpdate.isChecking ? 'size-4 motion-safe:animate-spin' : 'size-4'} />
            Conferir /version.json
          </Button>
          {hasUpdate ? (
            <Button type="button" size="sm" onClick={() => appUpdate.reloadApp()}>
              <RefreshCw className="size-4" />
              Atualizar minha aba
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}

function DeleteNoteButton({
  permission,
  disabled,
  onClick,
}: {
  permission?: string
  disabled: boolean
  onClick: () => void
}) {
  const button = (
    <Button type="button" size="sm" variant="ghost" disabled={disabled} onClick={onClick}>
      Excluir
    </Button>
  )
  if (!permission) return button
  return <Can permission={permission}>{button}</Can>
}

function audienceCaption(
  item: SystemReleaseNoteItem,
  options?: SystemReleaseNotesAdapter['audienceOptions'],
): string | null {
  const text = formatSystemAudienceCaption(item, options)
  return text || null
}

function ReleaseNotesSection({ releaseNotes }: { releaseNotes: SystemReleaseNotesAdapter }) {
  const [pendingId, setPendingId] = useState<string | null>(null)
  const latest = releaseNotes.items[0] ?? null
  const older = releaseNotes.items.slice(1)

  const create = () => {
    if (!releaseNotes.onCreate) return
    openReleaseNoteFormModal({
      onSubmit: releaseNotes.onCreate,
      audience: releaseNotes.audience,
      audienceOptions: releaseNotes.audienceOptions,
    })
  }

  const remove = async (item: SystemReleaseNoteItem) => {
    if (!releaseNotes.onDelete) return
    setPendingId(item.id)
    try {
      await releaseNotes.onDelete(item)
    } finally {
      setPendingId(null)
    }
  }

  const refreshButton = releaseNotes.onRefresh ? (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={releaseNotes.isLoading}
      onClick={() => void releaseNotes.onRefresh?.()}
    >
      <RefreshCw className={releaseNotes.isLoading ? 'size-4 motion-safe:animate-spin' : 'size-4'} />
      Recarregar
    </Button>
  ) : null

  const createButton = releaseNotes.onCreate ? (
    <Button type="button" size="sm" onClick={create}>
      Nova nota
    </Button>
  ) : null

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-heading text-title font-medium">Notas de versão</h2>
          <p className="text-body text-muted-foreground">
            A primeira da lista é a última atualização.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {refreshButton}
          {createButton && releaseNotes.managePermission ? (
            <Can permission={releaseNotes.managePermission}>{createButton}</Can>
          ) : (
            createButton
          )}
        </div>
      </div>

      {releaseNotes.isLoading && releaseNotes.items.length === 0 ? (
        <p className="text-body text-muted-foreground">Carregando notas…</p>
      ) : null}

      {!releaseNotes.isLoading && !latest ? (
        <Card>
          <CardContent className="py-6 text-body text-muted-foreground">
            Nenhuma nota publicada.
          </CardContent>
        </Card>
      ) : null}

      {latest ? (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2 space-y-0">
            <div className="space-y-1">
              <CardTitle>Última atualização</CardTitle>
              <CardDescription>{latest.title}</CardDescription>
              {audienceCaption(latest, releaseNotes.audienceOptions) ? (
                <p className="text-caption text-muted-foreground">
                  {audienceCaption(latest, releaseNotes.audienceOptions)}
                </p>
              ) : null}
            </div>
            <Badge variant="secondary">{latest.version}</Badge>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {latest.summary ? <p className="text-body text-foreground">{latest.summary}</p> : null}
            <div className="flex flex-wrap items-center gap-2">
              {latest.publishedAt ? (
                <span className="text-caption text-muted-foreground">{formatWhen(latest.publishedAt)}</span>
              ) : null}
              <Button
                type="button"
                size="sm"
                className="ml-auto"
                onClick={() => openReleaseNoteModal(latest)}
              >
                Ver novidades da versão
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {older.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {older.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{item.version}</Badge>
                  <span className="text-label font-medium text-foreground">{item.title}</span>
                </div>
                {item.publishedAt ? (
                  <p className="mt-1 text-caption text-muted-foreground">{formatWhen(item.publishedAt)}</p>
                ) : null}
                {audienceCaption(item, releaseNotes.audienceOptions) ? (
                  <p className="mt-1 text-caption text-muted-foreground">
                    {audienceCaption(item, releaseNotes.audienceOptions)}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => openReleaseNoteModal(item)}>
                  Ver
                </Button>
                {releaseNotes.onDelete ? (
                  <DeleteNoteButton
                    permission={releaseNotes.managePermission}
                    disabled={pendingId === item.id}
                    onClick={() => void remove(item)}
                  />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

const userDescription = 'Notas da versão e a build carregada nesta sessão.'
const operatorDescription =
  'Build desta sessão, notas de versão e, quando o projeto permitir, sessões e reload forçado.'

function notesForAudience(
  releaseNotes: SystemReleaseNotesAdapter | null | undefined,
  audience: SystemUpdateAudience,
): SystemReleaseNotesAdapter | null {
  if (!releaseNotes) return null
  if (audience === 'operator') return releaseNotes
  return {
    items: releaseNotes.items,
    isLoading: releaseNotes.isLoading,
  }
}

export function SystemUpdatePanel({
  title = 'Atualização',
  description,
  audience = 'operator',
  chrome = true,
  sessions,
  forceReload,
  releaseNotes,
}: SystemUpdatePanelProps) {
  const isUser = audience === 'user'
  const visibleSessions = isUser ? null : sessions
  const visibleReload = isUser ? null : forceReload
  const visibleNotes = notesForAudience(releaseNotes, audience)
  const resolvedDescription = description ?? (isUser ? userDescription : operatorDescription)
  const appUpdate = useOptionalAppUpdate()
  const [reason, setReason] = useState('')
  const [includeCurrentTab, setIncludeCurrentTab] = useState(visibleReload?.includeCurrentTabDefault ?? false)
  const [pending, setPending] = useState(false)
  const [lastResult, setLastResult] = useState<SystemForceReloadResult | null>(null)
  const busy = Boolean(visibleReload?.isBusy) || pending

  const trigger = async () => {
    if (!visibleReload || busy) return
    setPending(true)
    try {
      const result = await visibleReload.onTrigger({
        includeCurrentTab,
        reason: reason.trim() || undefined,
      })
      setLastResult(result ?? null)
    } finally {
      setPending(false)
    }
  }

  const reloadControls = visibleReload ? (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="system-reload-reason">Motivo para log de auditoria (opcional)</Label>
        <Input
          id="system-reload-reason"
          placeholder="Ex.: Hotfix de contrato publicado"
          maxLength={240}
          value={reason}
          disabled={busy}
          onChange={(event) => setReason(event.target.value)}
        />
      </div>
      <div className="flex items-center gap-3">
        <Switch
          id="system-reload-include-tab"
          checked={includeCurrentTab}
          disabled={busy}
          onCheckedChange={setIncludeCurrentTab}
        />
        <Label htmlFor="system-reload-include-tab">Incluir esta aba atual</Label>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
        {visibleReload.onQuickAnnouncement ? (
          <Button type="button" variant="secondary" disabled={busy} onClick={visibleReload.onQuickAnnouncement}>
            <BellRing className="size-4" />
            Avisar atualização em breve
          </Button>
        ) : null}
        <Button type="button" variant="destructive" disabled={busy} onClick={() => void trigger()}>
          <RotateCcw className="size-4" />
          Forçar reload
        </Button>
      </div>
      {lastResult?.triggeredAt ? (
        <p className="text-caption text-muted-foreground">
          Último disparo ({formatWhen(lastResult.triggeredAt)}
          ):{' '}
          {lastResult.notifiedSessions != null ? (
            <>
              <strong className="font-medium text-foreground">{lastResult.notifiedSessions}</strong> sessão(ões)
            </>
          ) : (
            'comando enviado'
          )}
          {lastResult.uniqueUsers != null ? ` · ${lastResult.uniqueUsers} usuário(s)` : ''}.
        </p>
      ) : null}
    </div>
  ) : null

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      {chrome ? (
        <div>
          <h1 className="font-heading text-title font-medium">{title}</h1>
          <p className="text-body text-muted-foreground">{resolvedDescription}</p>
        </div>
      ) : null}

      {chrome && (appUpdate || visibleSessions) ? (
        <div className="flex flex-col gap-4">
          <BuildCard />
          {visibleSessions ? (
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2 space-y-0">
                <div className="space-y-1">
                  <CardTitle>{visibleSessions.title ?? 'Sessões conectadas'}</CardTitle>
                  <CardDescription>
                    {visibleSessions.description ?? 'Conexões que podem receber o comando agora.'}
                  </CardDescription>
                </div>
                <Badge variant={visibleSessions.summary ? 'info' : 'outline'}>
                  <Radio className="mr-1 size-3" aria-hidden />
                  {visibleSessions.summary
                    ? `${visibleSessions.summary.totalSessions} ativa(s)`
                    : (visibleSessions.badgeLabel ?? 'Sob consulta')}
                </Badge>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 text-caption">
                {visibleSessions.summary ? (
                  <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-surface-inset p-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-muted-foreground">Abas / sockets</span>
                      <span className="font-heading text-title font-medium text-foreground">
                        {visibleSessions.summary.totalSessions}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-muted-foreground">Usuários únicos</span>
                      <span className="font-heading text-title font-medium text-foreground">
                        {visibleSessions.summary.uniqueUsers ?? '—'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-lg border border-dashed border-border p-3 text-muted-foreground">
                    <Users className="size-4 shrink-0" aria-hidden />
                    <span>Consulte quantos clientes estão conectados agora.</span>
                  </div>
                )}
                <div className="flex justify-end">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={visibleSessions.isLoading || busy}
                    onClick={() => void visibleSessions.onConsult()}
                  >
                    <RefreshCw className={visibleSessions.isLoading ? 'size-4 motion-safe:animate-spin' : 'size-4'} />
                    {visibleSessions.summary ? 'Atualizar contagem' : 'Consultar sessões'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}

      {chrome && visibleReload ? (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2 space-y-0">
            <div className="space-y-1">
              <CardTitle>Reload forçado</CardTitle>
              <CardDescription>
                Recarrega as outras abas na hora. Com o switch desligado, esta aba permanece aberta.
              </CardDescription>
            </div>
            {visibleReload.permission ? (
              <Can
                permission={visibleReload.permission}
                fallback={<Badge variant="outline">Somente leitura</Badge>}
              >
                <Badge variant="warning">Ação administrativa</Badge>
              </Can>
            ) : (
              <Badge variant="warning">Ação administrativa</Badge>
            )}
          </CardHeader>
          <CardContent>
            {visibleReload.permission ? (
              <Can
                permission={visibleReload.permission}
                fallback={
                  <p className="text-body text-muted-foreground">
                    Sua conta não possui a permissão {visibleReload.permission} para disparar o reload.
                  </p>
                }
              >
                {reloadControls}
              </Can>
            ) : (
              reloadControls
            )}
          </CardContent>
        </Card>
      ) : null}

      {visibleNotes ? <ReleaseNotesSection releaseNotes={visibleNotes} /> : null}
    </div>
  )
}
