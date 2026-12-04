import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@cristian-israel/ilumea_ui'
import { Activity, RefreshCw, Server, Wifi } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import type {
  ApiHealthClient,
  HealthCheckResult,
  HealthStatus,
  SocketConnectionStatus,
  SocketHealthClient,
  SystemHealthPanelProps,
} from './types'

type ClientRuntimeState = {
  status: HealthStatus
  result?: HealthCheckResult
  checkedAt?: Date
}

const statusLabel: Record<HealthStatus, string> = {
  idle: 'Aguardando',
  checking: 'Verificando...',
  online: 'Online',
  offline: 'Offline',
  error: 'Erro',
}

const statusVariant: Record<
  HealthStatus,
  'secondary' | 'info' | 'success' | 'warning' | 'destructive'
> = {
  idle: 'secondary',
  checking: 'info',
  online: 'success',
  offline: 'warning',
  error: 'destructive',
}

const socketConnectionLabel: Record<SocketConnectionStatus, string> = {
  disconnected: 'Desconectado',
  connecting: 'Conectando',
  connected: 'Conectado',
  error: 'Erro de conexão',
}

const socketConnectionVariant: Record<
  SocketConnectionStatus,
  'secondary' | 'info' | 'success' | 'destructive'
> = {
  disconnected: 'secondary',
  connecting: 'info',
  connected: 'success',
  error: 'destructive',
}

function formatCheckedAt(value?: Date | string) {
  if (!value) return null
  const date = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function ClientHealthCard({
  name,
  description,
  target,
  state,
  extraBadge,
  onTest,
}: {
  name: string
  description?: string
  target?: string
  state?: ClientRuntimeState
  extraBadge?: { label: string; variant: 'secondary' | 'info' | 'success' | 'destructive' }
  onTest: () => void
}) {
  const status: HealthStatus = state?.status ?? 'idle'
  const result = state?.result
  const timeLabel = formatCheckedAt(result?.checkedAt ?? state?.checkedAt)
  const detailEntries = result?.details ? Object.entries(result.details) : []

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="truncate">{name}</CardTitle>
            <Badge variant={statusVariant[status]}>{statusLabel[status]}</Badge>
            {extraBadge ? <Badge variant={extraBadge.variant}>{extraBadge.label}</Badge> : null}
          </div>
          {description ? <CardDescription>{description}</CardDescription> : null}
          {target ? (
            <p className="truncate font-mono text-caption text-muted-foreground">{target}</p>
          ) : null}
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={status === 'checking'}
          onClick={onTest}
        >
          <RefreshCw className={status === 'checking' ? 'size-4 animate-spin' : 'size-4'} />
          Testar
        </Button>
      </CardHeader>

      {result || timeLabel ? (
        <CardContent className="flex flex-col gap-2 border-t border-border pt-3 text-caption">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
            {typeof result?.latencyMs === 'number' ? (
              <span>
                Latência: <strong className="font-medium text-foreground">{result.latencyMs} ms</strong>
              </span>
            ) : null}
            {typeof result?.statusCode === 'number' ? (
              <span>
                Status HTTP: <strong className="font-medium text-foreground">{result.statusCode}</strong>
              </span>
            ) : null}
            {timeLabel ? <span>Última verificação: {timeLabel}</span> : null}
          </div>

          {result?.message ? (
            <p className={result.ok ? 'text-muted-foreground' : 'text-destructive'}>
              {result.message}
            </p>
          ) : null}

          {detailEntries.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {detailEntries.map(([key, value]) => (
                <Badge key={key} variant="outline">
                  {key}: {String(value)}
                </Badge>
              ))}
            </div>
          ) : null}
        </CardContent>
      ) : null}
    </Card>
  )
}

export function SystemHealthPanel({
  title = 'Saúde do Sistema',
  description = 'Verificação de disponibilidade e latência das APIs e Sockets configurados.',
  apis,
  sockets,
  defaultTab = 'api',
  autoCheckOnMount = true,
}: SystemHealthPanelProps) {
  const [activeTab, setActiveTab] = useState<'api' | 'socket'>(defaultTab)
  const [states, setStates] = useState<Record<string, ClientRuntimeState>>({})
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const runCheck = useCallback(async (key: string, check: () => Promise<HealthCheckResult>) => {
    setStates((prev) => ({
      ...prev,
      [key]: { ...prev[key], status: 'checking' },
    }))

    const startedAt = performance.now()
    try {
      const result = await check()
      const measuredLatency = Math.round(performance.now() - startedAt)
      if (!mountedRef.current) return
      setStates((prev) => ({
        ...prev,
        [key]: {
          status: result.ok ? 'online' : 'offline',
          result: {
            ...result,
            latencyMs: result.latencyMs ?? measuredLatency,
          },
          checkedAt: new Date(),
        },
      }))
    } catch (error) {
      if (!mountedRef.current) return
      const message =
        error instanceof Error ? error.message : 'Falha ao executar verificação de saúde.'
      setStates((prev) => ({
        ...prev,
        [key]: {
          status: 'error',
          result: {
            ok: false,
            message,
          },
          checkedAt: new Date(),
        },
      }))
    }
  }, [])

  const runAllInTab = useCallback(
    (tab: 'api' | 'socket') => {
      if (tab === 'api') {
        apis.forEach((client) => void runCheck(`api:${client.id}`, client.check))
      } else {
        sockets.forEach((client) => void runCheck(`socket:${client.id}`, client.check))
      }
    },
    [apis, sockets, runCheck],
  )

  const runAll = useCallback(() => {
    apis.forEach((client) => void runCheck(`api:${client.id}`, client.check))
    sockets.forEach((client) => void runCheck(`socket:${client.id}`, client.check))
  }, [apis, sockets, runCheck])

  useEffect(() => {
    if (!autoCheckOnMount) return
    runAll()
  }, [autoCheckOnMount, runAll])

  const isCheckingAny = Object.values(states).some((item) => item.status === 'checking')

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-title font-medium">{title}</h1>
          <p className="text-body text-muted-foreground">{description}</p>
        </div>

        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={isCheckingAny || (apis.length === 0 && sockets.length === 0)}
          onClick={() => runAllInTab(activeTab)}
        >
          <Activity className="size-4" />
          Testar aba atual
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'api' | 'socket')}>
        <TabsList>
          <TabsTrigger value="api" className="gap-2">
            <Server className="size-4" />
            API ({apis.length})
          </TabsTrigger>
          <TabsTrigger value="socket" className="gap-2">
            <Wifi className="size-4" />
            Socket ({sockets.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="api" className="mt-4 flex flex-col gap-3">
          {apis.length === 0 ? (
            <Card>
              <CardContent className="py-6 text-center text-body text-muted-foreground">
                Nenhum client de API configurado.
              </CardContent>
            </Card>
          ) : (
            apis.map((client: ApiHealthClient) => (
              <ClientHealthCard
                key={client.id}
                name={client.name}
                description={client.description}
                target={client.target}
                state={states[`api:${client.id}`]}
                onTest={() => void runCheck(`api:${client.id}`, client.check)}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="socket" className="mt-4 flex flex-col gap-3">
          {sockets.length === 0 ? (
            <Card>
              <CardContent className="py-6 text-center text-body text-muted-foreground">
                Nenhum client de Socket configurado.
              </CardContent>
            </Card>
          ) : (
            sockets.map((client: SocketHealthClient) => (
              <ClientHealthCard
                key={client.id}
                name={client.name}
                description={client.description}
                target={client.target}
                state={states[`socket:${client.id}`]}
                extraBadge={{
                  label: socketConnectionLabel[client.connectionStatus],
                  variant: socketConnectionVariant[client.connectionStatus],
                }}
                onTest={() => void runCheck(`socket:${client.id}`, client.check)}
              />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

