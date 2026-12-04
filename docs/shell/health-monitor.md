# SystemHealthPanel (Diagnóstico de APIs e Sockets)

> Componente pronto do `@cristian-israel/ilumea_app_kit` para inspecionar a saúde de múltiplas APIs e múltiplos Sockets configurados pelo projeto consumidor.

---

## 1. Princípio

Assim como `AppShell`, `DataTable` e `PreferencesPanel`, o `@cristian-israel/ilumea_app_kit` **não importa `fetch` nem `socket.io-client`**, e **não fixa rotas nem nomes de eventos**. Ele entrega a interface padronizada (tabs `API` e `Socket`, cards de status, latência em `ms`, última verificação, erros, detalhes e ações de reteste) e recebe os clients e suas funções `check()` configurados pelo projeto.

---

## 2. Como funciona

- **Tabs principais:** `API` e `Socket`, exibindo a contagem de clients em cada aba.
- **Testar aba atual:** botão no cabeçalho para disparar todos os `check()` da aba ativa.
- **Cada card de client exibe:**
  - `name`, `description` e `target` (opcional — rótulo informativo como caminho da rota, URL ou namespace).
  - Badge de status do check (`Aguardando`, `Verificando...`, `Online`, `Offline`, `Erro`).
  - Em Sockets, um badge adicional refletindo `connectionStatus` (`Desconectado`, `Conectando`, `Conectado`, `Erro de conexão`).
  - Latência em `ms` (usa `result.latencyMs` se informado, ou mede automaticamente o tempo da chamada `check()`), `statusCode`, horário da última verificação, mensagem e `details` opcionais.
  - Botão individual **Testar**.

---

## 3. Contrato TypeScript (`@cristian-israel/ilumea_app_kit`)

```ts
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
  target?: string
  check: () => Promise<HealthCheckResult>
}

export type SocketHealthClient = {
  id: string
  name: string
  description?: string
  target?: string
  connectionStatus: SocketConnectionStatus
  check: () => Promise<HealthCheckResult>
}

export type SystemHealthPanelProps = {
  title?: string
  description?: string
  apis: ApiHealthClient[]
  sockets: SocketHealthClient[]
  defaultTab?: 'api' | 'socket'
  autoCheckOnMount?: boolean
}
```
