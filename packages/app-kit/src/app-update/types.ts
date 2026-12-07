export type AppBuildInfo = {
  version: string
  buildId: string
  builtAt?: string
}

export type AppUpdateTabTitleMode = 'prefix' | 'replace' | false

export type AppUpdateConfig = {
  /**
   * Habilita o monitoramento remoto de `/version.json`.
   * Padrão: ativo em produção quando `window.__ILUMEA_BUILD_INFO__` (ou `current`) existe.
   */
  enabled?: boolean
  /** Permite ativar o monitoramento automático também durante `vite dev`. Padrão: `false`. */
  enableInDev?: boolean
  /** Override manual dos metadados da build atual (padrão: `window.__ILUMEA_BUILD_INFO__`). */
  current?: AppBuildInfo | null
  /** Endpoint estático de manifesto de versão (padrão: `'/version.json'`). */
  versionUrl?: string
  /** Cooldown mínimo entre revalidações ao focar a aba ou reconectar (padrão: `20_000` ms). */
  focusCooldownMs?: number
  /** Cooldown mínimo entre revalidações ao trocar de rota na shell (padrão: `120_000` ms). */
  routeCheckCooldownMs?: number
  /**
   * Intervalo de fallback para telas abertas e visíveis sem interação, ex. monitor NOC
   * (padrão: `1_200_000` ms = 20 min). Nunca dispara enquanto a aba estiver oculta.
   */
  visibleFallbackIntervalMs?: number
  /** Exibe o rótulo discreto de versão/build no `AppShell` e `PreferencesPanel`. Padrão: `true`. */
  showVersionInShell?: boolean
  /**
   * Como sinalizar atualização disponível no `document.title`:
   * - `'prefix'` (padrão): `"↻ Atualização · <título da tela>"`
   * - `'replace'`: substitui pelo texto de `updateTabTitle`
   * - `false`: não altera o título da aba
   */
  tabTitleMode?: AppUpdateTabTitleMode
  /** Texto usado no título da aba quando `hasUpdate` é verdadeiro (padrão: `'Atualização'`). */
  updateTabTitle?: string
}

export type AppUpdateContextValue = {
  /** Build carregada atualmente na memória desta aba. */
  current: AppBuildInfo | null
  /** Nova build detectada no servidor (ou simulada), quando houver. */
  remote: AppBuildInfo | null
  /** Verdadeiro quando existe uma build mais recente aguardando o clique do usuário para recarregar. */
  hasUpdate: boolean
  /** Verdadeiro durante uma requisição ativa ao `/version.json`. */
  isChecking: boolean
  /** Timestamp (`Date.now()`) da última checagem concluída. */
  lastCheckedAt: number | null
  /** Se a shell deve exibir o rótulo da versão atual. */
  showVersionInShell: boolean
  /** Dispara uma verificação imediata de versão (`force: true` ignora cooldown e cache condicional). */
  checkNow: (options?: { force?: boolean }) => Promise<AppBuildInfo | null>
  /**
   * Recarrega a aplicação. No uso normal, só é chamado quando o próprio usuário escolhe atualizar
   * (ou quando a aplicação hospedeira recebe um comando administrativo de reload forçado).
   */
  reloadApp: (options?: { broadcast?: boolean }) => void
  /** Simula a chegada de uma nova build para testes visuais em Playground/Storybook. */
  simulateUpdate: (mockRemote?: Partial<AppBuildInfo>) => void
  /** Limpa uma atualização simulada e restaura o estado original. */
  clearSimulatedUpdate: () => void
}

