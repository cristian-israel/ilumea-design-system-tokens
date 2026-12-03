import { AppShell, getPermissionForPath, PageContainer, RequirePermission } from '@ilumea/app-kit'
import { toast } from '@ilumea/ui'
import { useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'

import { usePlaygroundShortcuts } from '../hooks/use-playground-shortcuts'
import { navGrupos, navSimples } from '../mocks/nav'

export type NavMode = 'simples' | 'grupos'

export type ShellNavContext = {
  mode: NavMode
  setMode: (mode: NavMode) => void
}

export function ShellLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState<NavMode>('grupos')
  usePlaygroundShortcuts()

  const nav = mode === 'simples' ? navSimples : navGrupos
  const navPermission = useMemo(
    () => getPermissionForPath(nav, location.pathname),
    [nav, location.pathname],
  )
  const breadcrumbs = useMemo(() => {
    const parts = location.pathname.split('/').filter(Boolean)
    if (parts.length === 0) return [{ label: 'Início' }]
    return [
      { label: 'Início', href: '/' },
      ...parts.map((part, index) => ({
        label: part,
        href: `/${parts.slice(0, index + 1).join('/')}`,
      })),
    ]
  }, [location.pathname])

  return (
    <AppShell
      brandName="Ilumea"
      nav={nav}
      currentPath={location.pathname}
      onNavigate={(href) => navigate(href)}
      breadcrumbs={breadcrumbs}
      headerMenu={[
        { id: 'empresa-a', label: 'Empresa A', onSelect: () => toast.info('Empresa A') },
        { id: 'empresa-b', label: 'Empresa B', onSelect: () => toast.info('Empresa B') },
      ]}
      user={{ title: 'Cristian Israel', subtitle: 'cristian@ilumea.dev', initials: 'CI' }}
      userMenu={[
        {
          id: 'trocar-senha',
          label: 'Trocar senha',
          onSelect: () => toast.info('Trocar senha'),
        },
        {
          id: 'preferencias',
          label: 'Preferências',
          onSelect: () => navigate('/preferencias'),
        },
      ]}
      onLogout={() => toast.success('Saiu')}
      logoutPlacement="menu"
      inbox={{
        count: 2,
        items: [
          {
            id: 'm1',
            from: 'Marina Costa',
            title: 'Orçamento revisado',
            description: 'Cliente pediu ajuste no item 3. Pode confirmar o valor antes de eu reenviar?',
            at: '09:41',
            onSelect: () => toast.info('Orçamento revisado'),
          },
          {
            id: 'm2',
            from: 'Equipe comercial',
            title: 'Contrato assinado',
            description: 'O PDF está na pasta do cliente.',
            at: 'Ontem',
            read: true,
          },
          {
            id: 'm3',
            from: 'Sistema',
            title: 'Falha na exportação',
            description: 'A planilha de cobrança não foi gerada.',
            at: 'Seg',
            onSelect: () => toast.warning('Falha na exportação'),
          },
        ],
      }}
      notifications={{
        count: 2,
        items: [
          {
            id: 'n1',
            title: 'Nova ordem',
            description: 'OS-1042 aguardando triagem',
            onSelect: () => toast.info('OS-1042'),
          },
          {
            id: 'n2',
            title: 'Exportação pronta',
            description: 'Relatório de cobrança',
            read: true,
          },
        ],
      }}
    >
      <PageContainer size="full">
        <RequirePermission
          permission={navPermission}
          path={location.pathname}
          onGoHome={() => navigate('/')}
          onGoBack={() => navigate(-1)}
        >
          <Outlet context={{ mode, setMode } satisfies ShellNavContext} />
        </RequirePermission>
      </PageContainer>
    </AppShell>
  )
}
