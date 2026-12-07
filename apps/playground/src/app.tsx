import {
  ActionDialogProvider,
  AppUpdateProvider,
  FileViewerProvider,
  NotFoundPage,
  PermissionsProvider,
  PreloaderProvider,
  RequirePermission,
  usePreloader,
} from '@cristian-israel/ilumea_app_kit'
import { UIProvider } from '@cristian-israel/ilumea_ui'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router'

import {
  getBootScenario,
  runBootScenario,
  setBootScenario,
  type BootScenario,
} from './mocks/boot-session'
import { ClientesPage } from './pages/clientes-page'
import { ComponentesPage } from './pages/componentes/componentes-page'
import { DesignPage } from './pages/design-page'
import { FormulariosPage } from './pages/formularios-page'
import { HomePage, PlaceholderPage } from './pages/home-page'
import { LoginPage } from './pages/login-page'
import { AtualizacaoPage } from './pages/atualizacao-page'
import { ComunicadosPage } from './pages/comunicados-page'
import { NotificacoesPage } from './pages/notificacoes-page'
import { PreferenciasPage } from './pages/preferencias-page'
import { SaudePage } from './pages/saude-page'
import { ShellLayout } from './pages/shell-layout'
import { TabelaPage } from './pages/tabela/tabela-page'
import { readShowPreloader, subscribeShowPreloader } from './show-preloader'

type PlaygroundBootContextValue = {
  triggerScenario: (scenario: BootScenario) => void
}

type PlaygroundPermissionsContextValue = {
  permissions: ReadonlySet<string>
  togglePermission: (permission: string) => void
  grantAll: () => void
  resetDefault: () => void
}

const PlaygroundBootContext = createContext<PlaygroundBootContextValue | null>(null)
const PlaygroundPermissionsContext = createContext<PlaygroundPermissionsContextValue | null>(null)

export function usePlaygroundBoot() {
  const ctx = useContext(PlaygroundBootContext)
  if (!ctx) throw new Error('usePlaygroundBoot deve ser usado dentro de AppProviders')
  return ctx
}

export function usePlaygroundPermissions() {
  const ctx = useContext(PlaygroundPermissionsContext)
  if (!ctx) throw new Error('usePlaygroundPermissions deve ser usado dentro de AppProviders')
  return ctx
}

function BootOrchestrator({
  scenario,
  runId,
  children,
}: {
  scenario: BootScenario
  runId: number
  children: ReactNode
}) {
  const preloader = usePreloader()
  const preloaderRef = useRef(preloader)
  preloaderRef.current = preloader

  useEffect(() => {
    return runBootScenario(preloaderRef.current, scenario)
  }, [scenario, runId])

  return <>{children}</>
}

function AppProviders({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [scenario, setScenario] = useState<BootScenario>(() => getBootScenario())
  const [runId, setRunId] = useState(0)
  const [permissions, setPermissions] = useState<Set<string>>(() => new Set(['clientes:ver']))
  const [showPreloader, setShowPreloader] = useState(readShowPreloader)

  useEffect(() => subscribeShowPreloader(setShowPreloader), [])

  const can = useCallback((permission: string) => permissions.has(permission), [permissions])

  const togglePermission = useCallback((permission: string) => {
    setPermissions((prev) => {
      const next = new Set(prev)
      if (next.has(permission)) next.delete(permission)
      else next.add(permission)
      return next
    })
  }, [])

  const grantAll = useCallback(() => {
    setPermissions(new Set(['clientes:ver', 'filiais:regioes', 'financeiro:ver', 'admin:ver']))
  }, [])

  const resetDefault = useCallback(() => {
    setPermissions(new Set(['clientes:ver']))
  }, [])

  const permissionsControl = useMemo<PlaygroundPermissionsContextValue>(
    () => ({ permissions, togglePermission, grantAll, resetDefault }),
    [permissions, togglePermission, grantAll, resetDefault],
  )

  const triggerScenario = useCallback((next: BootScenario) => {
    setBootScenario(next)
    setScenario(next)
    setRunId((id) => id + 1)
  }, [])

  const handleRetry = useCallback(() => {
    setBootScenario('authenticated')
    setScenario('authenticated')
    setRunId((id) => id + 1)
  }, [])

  return (
    <AppUpdateProvider currentPath={location.pathname}>
      <UIProvider onOverlayRedirect={(path) => navigate(path, { replace: true })}>
        <PermissionsProvider can={can}>
          <PlaygroundPermissionsContext.Provider value={permissionsControl}>
            <PreloaderProvider
              brandName="Ilumea"
              defaultMessage="Conferindo autenticação..."
              currentPath={location.pathname}
              onNavigate={(to, options) => navigate(to, { replace: options?.replace ?? true })}
              enabled={showPreloader}
              initialActive={showPreloader}
              minDurationMs={320}
              timeoutMs={scenario === 'timeout' ? 2500 : 12000}
              onRetry={handleRetry}
            >
              <PlaygroundBootContext.Provider value={{ triggerScenario }}>
                <BootOrchestrator scenario={scenario} runId={runId}>
                  <FileViewerProvider>{children}</FileViewerProvider>
                </BootOrchestrator>
              </PlaygroundBootContext.Provider>
            </PreloaderProvider>
          </PlaygroundPermissionsContext.Provider>
        </PermissionsProvider>
      </UIProvider>
    </AppUpdateProvider>
  )
}

function ProtectedRegioesPage() {
  const navigate = useNavigate()
  return (
    <RequirePermission
      permission="filiais:regioes"
      path="/filiais/regioes"
      onGoHome={() => navigate('/')}
      onGoBack={() => navigate(-1)}
    >
      <PlaceholderPage title="Regiões" />
    </RequirePermission>
  )
}

function EmbeddedNotFound() {
  const navigate = useNavigate()
  const location = useLocation()
  return (
    <NotFoundPage
      layout="embedded"
      path={location.pathname}
      onGoHome={() => navigate('/')}
      onGoBack={() => navigate(-1)}
    />
  )
}

function FullscreenNotFound() {
  const navigate = useNavigate()
  return (
    <NotFoundPage
      layout="fullscreen"
      path="/publico/relatorios/2026/faturamento/detalhes/registro-inexistente-99481"
      onGoHome={() => navigate('/')}
      onGoBack={() => navigate(-1)}
    />
  )
}

export function App() {
  return (
    <ActionDialogProvider>
      <BrowserRouter>
        <AppProviders>
          <Routes>
            <Route path="login" element={<LoginPage />} />
            <Route path="404-publico" element={<FullscreenNotFound />} />
            <Route element={<ShellLayout />}>
              <Route index element={<HomePage />} />
              <Route path="componentes" element={<ComponentesPage />} />
              <Route path="tabela" element={<TabelaPage />} />
              <Route path="clientes/*" element={<ClientesPage />} />
              <Route path="formularios" element={<FormulariosPage />} />
              <Route path="design" element={<DesignPage />} />
              <Route path="navegacao" element={<Navigate to="/design" replace />} />
              <Route path="preferencias" element={<PreferenciasPage />} />
              <Route path="saude" element={<SaudePage />} />
              <Route path="logs" element={<PlaceholderPage title="Logs" />} />
              <Route path="atualizacao" element={<AtualizacaoPage />} />
              <Route path="comunicados" element={<ComunicadosPage />} />
              <Route path="notificacoes" element={<NotificacoesPage />} />
              <Route path="config" element={<PlaceholderPage title="Configurações" />} />
              <Route path="ordens/abertas" element={<PlaceholderPage title="Ordens abertas" />} />
              <Route path="ordens/fechadas" element={<PlaceholderPage title="Ordens fechadas" />} />
              <Route path="ordens/financeiro" element={<PlaceholderPage title="Financeiro" />} />
              <Route path="filiais" element={<PlaceholderPage title="Filiais" />} />
              <Route path="filiais/regioes" element={<ProtectedRegioesPage />} />
              <Route path="admin" element={<PlaceholderPage title="Admin" />} />
              <Route path="*" element={<EmbeddedNotFound />} />
            </Route>
          </Routes>
        </AppProviders>
      </BrowserRouter>
    </ActionDialogProvider>
  )
}
