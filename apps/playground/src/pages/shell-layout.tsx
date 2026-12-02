import { AppShell, PageContainer } from '@ilumea/app-kit'
import { Button, toast } from '@ilumea/ui'
import { useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'

import { canDemo, navGrupos, navSimples } from '../mocks/nav'

type NavMode = 'simples' | 'grupos'

export function ShellLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState<NavMode>('grupos')

  const nav = mode === 'simples' ? navSimples : navGrupos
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
      can={canDemo}
      currentPath={location.pathname}
      onNavigate={(href) => navigate(href)}
      breadcrumbs={breadcrumbs}
      headerMenu={[
        { id: 'empresa-a', label: 'Empresa A', onSelect: () => toast.info('Empresa A') },
        { id: 'empresa-b', label: 'Empresa B', onSelect: () => toast.info('Empresa B') },
      ]}
      user={{ title: 'Cristian Israel', subtitle: 'Desenvolvedor', initials: 'CI' }}
      userMenu={[
        { id: 'perfil', label: 'Perfil', onSelect: () => toast.info('Perfil') },
        { id: 'preferencias', label: 'Preferências', onSelect: () => navigate('/preferencias') },
      ]}
      onLogout={() => toast.success('Saiu')}
      logoutPlacement="menu"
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
      topbarActions={
        <div className="hidden items-center gap-1 sm:flex">
          <Button
            size="sm"
            variant={mode === 'simples' ? 'default' : 'outline'}
            onClick={() => setMode('simples')}
          >
            Só rotas
          </Button>
          <Button
            size="sm"
            variant={mode === 'grupos' ? 'default' : 'outline'}
            onClick={() => setMode('grupos')}
          >
            Grupos
          </Button>
        </div>
      }
    >
      <PageContainer size="full" className="min-h-0">
        <Outlet />
      </PageContainer>
    </AppShell>
  )
}
