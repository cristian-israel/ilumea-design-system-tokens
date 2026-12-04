import { AppShell, getPermissionForPath, PageContainer, RequirePermission } from '@cristian-israel/ilumea_app_kit'
import { toast } from '@cristian-israel/ilumea_ui'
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
        count: 3,
        items: [
          {
            id: 'm1',
            from: 'Marina Costa',
            title: 'Orçamento — ajuste no item 3',
            description:
              'Cliente pediu revisão do valor. Pode confirmar antes de eu reenviar a proposta?',
            at: '09:41',
            receivedAt: '2026-03-04T12:41:00.000Z',
            onSelect: () => toast.info('Abrir orçamento'),
          },
          {
            id: 'm2',
            from: 'Rafael Nunes',
            title: 'Aprovação de despesa',
            description: 'Pedágio + combustível da viagem SC-102. Preciso do seu OK até o fim do dia.',
            at: '08:15',
            receivedAt: '2026-03-04T11:15:00.000Z',
            onSelect: () => toast.info('Abrir despesa'),
          },
          {
            id: 'm3',
            from: 'Ana Paula',
            title: 'Ticket transferido para você',
            description: 'Cliente pediu retorno sobre o prazo de instalação em Joinville.',
            at: 'Ontem',
            receivedAt: '2026-03-03T16:20:00.000Z',
            onSelect: () => toast.info('Abrir ticket'),
          },
          {
            id: 'm4',
            from: 'Equipe comercial',
            title: 'Contrato assinado',
            description: 'O PDF está na pasta do cliente Alpha.',
            at: 'Seg',
            receivedAt: '2026-03-02T14:00:00.000Z',
            read: true,
            onSelect: () => toast.info('Abrir contrato'),
          },
          {
            id: 'm5',
            from: 'Bruno Silva',
            title: 'Dúvida no formulário de frota',
            description: 'Qual centro de custo uso para veículo locado?',
            at: 'Seg',
            receivedAt: '2026-03-02T10:30:00.000Z',
            read: true,
            onSelect: () => toast.info('Abrir mensagem'),
          },
        ],
      }}
      notifications={{
        count: 3,
        items: [
          {
            id: 'n1',
            title: 'Nova ordem',
            description: 'OS-1042 aguardando triagem',
            at: 'há 12 min',
            receivedAt: '2026-03-04T13:00:00.000Z',
            onSelect: () => toast.info('OS-1042'),
          },
          {
            id: 'n2',
            title: 'Falha na exportação',
            description: 'Planilha de cobrança não foi gerada',
            at: 'há 1 h',
            receivedAt: '2026-03-04T12:10:00.000Z',
            onSelect: () => toast.warning('Exportação'),
          },
          {
            id: 'n3',
            title: 'Job de sincronização',
            description: 'Integração ERP concluída com 2 avisos',
            at: '09:02',
            receivedAt: '2026-03-04T12:02:00.000Z',
            onSelect: () => toast.info('Sincronização'),
          },
          {
            id: 'n4',
            title: 'Exportação pronta',
            description: 'Relatório de cobrança',
            at: 'Ontem',
            receivedAt: '2026-03-03T18:40:00.000Z',
            read: true,
            onSelect: () => toast.info('Relatório'),
          },
          {
            id: 'n5',
            title: 'Lista atualizada',
            description: 'Clientes — 14 registros novos',
            at: 'Seg',
            receivedAt: '2026-03-02T11:05:00.000Z',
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
