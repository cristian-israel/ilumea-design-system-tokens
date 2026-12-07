import type { NavGroup } from '@cristian-israel/ilumea_app_kit'
import {
  Activity,
  Bell,
  Building2,
  ClipboardList,
  FileText,
  Home,
  PanelLeft,
  Megaphone,
  RefreshCw,
  ScrollText,
  Settings,
  SlidersHorizontal,
  Users,
  Wrench,
} from 'lucide-react'

/** Só rotas, sem título de grupo e sem subrota. */
export const navSimples: NavGroup[] = [
  {
    id: 'main',
    items: [
      { id: 'inicio', label: 'Início', href: '/', icon: Home },
      { id: 'componentes', label: 'Componentes', href: '/componentes', icon: Wrench },
      { id: 'tabela', label: 'Tabela', href: '/tabela', icon: ClipboardList },
      { id: 'clientes', label: 'Clientes', href: '/clientes', icon: Users },
      { id: 'formularios', label: 'Formulários', href: '/formularios', icon: FileText },
      { id: 'design', label: 'Design', href: '/design', icon: PanelLeft },
      { id: 'config', label: 'Configurações', href: '/config', icon: Settings },
      { id: 'saude', label: 'Saúde', href: '/saude', icon: Activity },
      { id: 'logs', label: 'Logs', href: '/logs', icon: ScrollText },
      { id: 'comunicados', label: 'Comunicados', href: '/comunicados', icon: Megaphone },
      { id: 'notificacoes', label: 'Notificações', href: '/notificacoes', icon: Bell },
      { id: 'atualizacao', label: 'Atualização', href: '/atualizacao', icon: RefreshCw },
      { id: 'preferencias', label: 'Preferências', href: '/preferencias', icon: SlidersHorizontal },
    ],
  },
]

/** Grupo > rota > subrota. Inclui um item com can falso. */
export const navGrupos: NavGroup[] = [
  {
    id: 'geral',
    label: 'Geral',
    items: [
      { id: 'inicio', label: 'Início', href: '/', icon: Home },
      { id: 'componentes', label: 'Componentes', href: '/componentes', icon: Wrench },
      { id: 'tabela', label: 'Tabela', href: '/tabela', icon: ClipboardList },
      { id: 'formularios', label: 'Formulários', href: '/formularios', icon: FileText },
    ],
  },
  {
    id: 'operacao',
    label: 'Operação',
    items: [
      { id: 'clientes', label: 'Clientes', href: '/clientes', icon: Users },
      {
        id: 'ordens',
        label: 'Ordens',
        icon: FileText,
        badge: 3,
        children: [
          { id: 'ordens-abertas', label: 'Abertas', href: '/ordens/abertas' },
          { id: 'ordens-fechadas', label: 'Fechadas', href: '/ordens/fechadas' },
          {
            id: 'ordens-financeiras',
            label: 'Financeiro',
            href: '/ordens/financeiro',
            permission: 'financeiro:ver',
          },
        ],
      },
      {
        id: 'filiais',
        label: 'Filiais',
        icon: Building2,
        children: [
          { id: 'filiais-lista', label: 'Lista', href: '/filiais' },
          {
            id: 'filiais-regioes',
            label: 'Regiões',
            href: '/filiais/regioes',
            permission: 'filiais:regioes',
          },
        ],
      },
    ],
  },
  {
    id: 'sistema',
    label: 'Sistema',
    items: [
      { id: 'design', label: 'Design', href: '/design', icon: PanelLeft },
      {
        id: 'admin',
        label: 'Painel admin',
        href: '/admin',
        icon: Settings,
        permission: 'admin:ver',
      },
      { id: 'comunicados', label: 'Comunicados', href: '/comunicados', icon: Megaphone },
      { id: 'notificacoes', label: 'Notificações', href: '/notificacoes', icon: Bell },
      { id: 'atualizacao', label: 'Atualização', href: '/atualizacao', icon: RefreshCw },
      { id: 'preferencias', label: 'Preferências', href: '/preferencias', icon: SlidersHorizontal },
    ],
  },
  {
    id: 'metricas',
    label: 'Métricas',
    items: [
      { id: 'saude', label: 'Saúde', href: '/saude', icon: Activity },
      { id: 'logs', label: 'Logs', href: '/logs', icon: ScrollText },
    ],
  },
]

export const demoPermissionCatalog = [
  { key: 'filiais:regioes', label: 'Filiais → Regiões', route: '/filiais/regioes' },
  { key: 'financeiro:ver', label: 'Ordens → Financeiro', route: '/ordens/financeiro' },
  { key: 'admin:ver', label: 'Sistema → Painel admin', route: '/admin' },
] as const

export const permissoesUsuario = new Set(['clientes:ver'])

export function canDemo(permission: string) {
  return permissoesUsuario.has(permission)
}
