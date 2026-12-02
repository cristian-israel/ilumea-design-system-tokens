import { UIProvider } from '@ilumea/ui'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'

import { ClientesPage } from './pages/clientes-page'
import { ComponentesPage } from './pages/componentes-page'
import { HomePage, PlaceholderPage } from './pages/home-page'
import { PreferenciasPage } from './pages/preferencias-page'
import { ShellLayout } from './pages/shell-layout'
import { TabelaPage } from './pages/tabela-page'

export function App() {
  return (
    <UIProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<ShellLayout />}>
            <Route index element={<HomePage />} />
            <Route path="componentes" element={<ComponentesPage />} />
            <Route path="tabela" element={<TabelaPage />} />
            {/* Splat: lista + sub-rotas (novo, novo-pagina) */}
            <Route path="clientes/*" element={<ClientesPage />} />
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
      </BrowserRouter>
    </UIProvider>
  )
}
