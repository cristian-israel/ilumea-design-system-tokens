export type HealthStatus = 'idle' | 'checking' | 'online' | 'offline' | 'error'

export type SocketConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

export type HealthCheckResult = {
  ok: boolean
  latencyMs?: number
  statusCode?: number
  message?: string
  checkedAt?: Date | string
  details?: Record<string, string | number | boolean>
}

export type ApiHealthClient = {
  id: string
  name: string
  description?: string
  /** Rótulo de destino exibido na UI (ex.: "/api/health", "https://..."). */
  target?: string
  /** Função executada ao testar este client de API. */
  check: () => Promise<HealthCheckResult>
}

export type SocketHealthClient = {
  id: string
  name: string
  description?: string
  /** Rótulo de destino/namespace exibido na UI (ex.: "/app", "wss://..."). */
  target?: string
  /** Estado atual da conexão no projeto. */
  connectionStatus: SocketConnectionStatus
  /** Função executada ao testar este client de Socket. */
  check: () => Promise<HealthCheckResult>
}

export type SystemHealthPanelProps = {
  title?: string
  description?: string
  apis: ApiHealthClient[]
  sockets: SocketHealthClient[]
  /** Aba inicial (padrão: "api"). */
  defaultTab?: 'api' | 'socket'
  /** Executa checagem automática ao montar o componente (padrão: true). */
  autoCheckOnMount?: boolean
}

