import { ActionDialogProvider, FileViewerProvider } from '@ilumea/app-kit'
import { UIProvider } from '@ilumea/ui'
import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router'

import { ClientesPage } from './pages/clientes-page'
import { ComponentesPage } from './pages/componentes/componentes-page'
import { FormulariosPage } from './pages/formularios-page'
import { HomePage, PlaceholderPage } from './pages/home-page'
import { DesignPage } from './pages/design-page'
import { PreferenciasPage } from './pages/preferencias-page'
import { ShellLayout } from './pages/shell-layout'
import { TabelaPage } from './pages/tabela/tabela-page'

function AppProviders({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  return (
    <UIProvider onOverlayRedirect={(path) => navigate(path, { replace: true })}>
      <FileViewerProvider>{children}</FileViewerProvider>
    </UIProvider>
  )
}

export function App() {
  return (
    <ActionDialogProvider>
      <BrowserRouter>
        <AppProviders>
          <Routes>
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
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </AppProviders>
      </BrowserRouter>
    </ActionDialogProvider>
  )
}
