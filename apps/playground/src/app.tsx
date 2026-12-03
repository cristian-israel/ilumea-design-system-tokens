import {
  ActionDialogProvider,
  FileViewerProvider,
  NotFoundPage,
  PreloaderProvider,
  usePreloader,
} from '@ilumea/app-kit'
import { UIProvider } from '@ilumea/ui'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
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
import { PreferenciasPage } from './pages/preferencias-page'
import { ShellLayout } from './pages/shell-layout'
import { TabelaPage } from './pages/tabela/tabela-page'

type PlaygroundBootContextValue = {
  triggerScenario: (scenario: BootScenario) => void
}

const PlaygroundBootContext = createContext<PlaygroundBootContextValue | null>(null)

export function usePlaygroundBoot() {
  const ctx = useContext(PlaygroundBootContext)
  if (!ctx) throw new Error('usePlaygroundBoot deve ser usado dentro de AppProviders')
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
    <UIProvider onOverlayRedirect={(path) => navigate(path, { replace: true })}>
      <PreloaderProvider
        brandName="Ilumea"
        defaultMessage="Conferindo autenticação..."
        currentPath={location.pathname}
        onNavigate={(to, options) => navigate(to, { replace: options?.replace ?? true })}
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
    </UIProvider>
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
              <Route path="config" element={<PlaceholderPage title="Configurações" />} />
              <Route path="ordens/abertas" element={<PlaceholderPage title="Ordens abertas" />} />
              <Route path="ordens/fechadas" element={<PlaceholderPage title="Ordens fechadas" />} />
              <Route path="ordens/financeiro" element={<PlaceholderPage title="Financeiro" />} />
              <Route path="filiais" element={<PlaceholderPage title="Filiais" />} />
              <Route path="filiais/regioes" element={<PlaceholderPage title="Regiões" />} />
              <Route path="admin" element={<PlaceholderPage title="Admin" />} />
              <Route path="*" element={<EmbeddedNotFound />} />
            </Route>
          </Routes>
        </AppProviders>
      </BrowserRouter>
    </ActionDialogProvider>
  )
}
