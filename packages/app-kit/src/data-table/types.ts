import type { BadgeProps } from '@cristian-israel/ilumea_ui'
import type { ColumnFiltersState, SortingState } from '@tanstack/react-table'
import type { ComponentType, ReactNode, SVGProps } from 'react'

import type { PermissionMode, PermissionRequirement } from '../permissions/types'

export type RowAction<T> = {
  title: string
  /** Ação de clique imperativa. Opcional quando `href` for informado. */
  onClick?: (row: T) => void
  /**
   * Rota de destino da ação (renderiza como `<Link>`, habilitando nativamente
   * clique do scroll e Ctrl/Cmd+clique para abrir em nova guia).
   */
  href?: (row: T) => string | null | undefined
  permission?: PermissionRequirement
  permissionMode?: PermissionMode
  /** Some da linha quando retorna true. A coluna de ações continua se outra ação da mesma linha ficar visível. */
  hidden?: (row: T) => boolean
}

export type ColumnDataType =
  | 'string'
  | 'number'
  | 'select'
  | 'multiSelect'
  | 'currency'
  | 'date'
  | 'dateTime'
  | 'dateTimeSecond'
  | 'boolean'
  | 'arrayString'
  | 'arrayNumber'
  | 'record'
  | 'action'

export type ColumnFilterOption = {
  label: string
  value: string
  /** Contagem faceted (preenchida pela DataTable quando disponível). */
  count?: number
}

export type ColumnBadgeVariant = NonNullable<BadgeProps['variant']>

export type ColumnBadgeItem = {
  /** Texto exibido no badge. Quando omitido, usa o valor formatado da célula. */
  label?: string
  /** Variante semântica do Badge do Ilumea. Padrão: `'secondary'`. */
  variant?: ColumnBadgeVariant
  /** Ícone opcional à esquerda do texto. */
  icon?: ToolbarIcon
  /**
   * Cor CSS/hex opcional para etiquetas/categorias dinâmicas do domínio.
   * Quando informada, aplica fundo sutil com `color-mix` e a cor no texto/ícone — sem borda
   * (mesmo padrão dos badges semânticos).
   */
  color?: string
}

export type ColumnBadgeConfig<T = unknown> =
  | Record<string, ColumnBadgeItem>
  | ((value: unknown, row: T) => ColumnBadgeItem | null | undefined)

export type ColumnConfig<T> = {
  accessorKey: string
  title: string
  type: ColumnDataType
  disableFilter?: boolean
  disableSorting?: boolean
  /** Opções do filtro (select, multiSelect, array*). */
  filterOptions?: ColumnFilterOption[]
  /** Padrão do popover de data: dia único ou período. */
  defaultDateFilterMode?: 'exact' | 'range'
  /**
   * Mapeamento declarativo de valores para `<Badge>` sem precisar de `onRenderCell`.
   * Precedência: `onRenderCell` > `badges` > render padrão por `type`.
   */
  badges?: ColumnBadgeConfig<T>
  onRenderCell?: (value: unknown, row: T) => ReactNode
  actions?: RowAction<T>[]
  permission?: PermissionRequirement
  permissionMode?: PermissionMode
}

/** Valores tipados do filtro de coluna (persistidos no storage). */
export type ColumnFilterValue =
  | string
  | number
  | boolean
  | string[]
  | { min?: number; max?: number }
  | { mode: 'exact'; date?: string }
  | { mode: 'range'; from?: string; to?: string }
  | null
  | undefined

export type PageSizeMode = 'dynamic' | 10 | 25 | 50 | 100

export type TableStorage = {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}

export type ToolbarIcon = ComponentType<SVGProps<SVGSVGElement>>

export type ToolbarAction = {
  id: string
  label: string
  icon?: ToolbarIcon
  onClick?: () => void
  /** Só layout: o projeto decide se abre rota ou modal */
  href?: string
  variant?: 'default' | 'outline' | 'ghost' | 'secondary'
  disabled?: boolean
  /**
   * Contagem no canto do botão (mesmo padrão do sino na topbar).
   * `0` / `undefined` / string vazia não renderiza.
   */
  badge?: number | string
  permission?: PermissionRequirement
  permissionMode?: PermissionMode
}

export type ToolbarReload = {
  onClick: () => void
  disabled?: boolean
  /** Exibir "Recarregar" no menu de contexto (botão direito). Padrão: `true` quando `origem.tipo === 'consulta'`. */
  contextMenu?: boolean
  /**
   * Quando `true`, exige que `filterApplied` seja verdadeiro antes de recarregar.
   * Com `onRequireFilter`, o botão segue clicável e abre o fluxo de filtro (ex.: rota `/filtrar`);
   * sem `onRequireFilter`, o botão fica desabilitado enquanto `filterApplied` for falso.
   */
  requireFilter?: boolean
  /** Host: há critério útil aplicado. Ignorado se `requireFilter` for falso/ausente. */
  filterApplied?: boolean
  /**
   * Chamado ao clicar em Recarregar quando `requireFilter` é `true` e `filterApplied` é falso.
   * Padrão recomendado: navegar para a rota `/filtrar` da tela.
   */
  onRequireFilter?: () => void
}

export type ToolbarNovo = {
  label?: string
  onClick?: () => void
  href?: string
  disabled?: boolean
  permission?: PermissionRequirement
  permissionMode?: PermissionMode
}

export const exportFormats = ['json', 'csv', 'excel'] as const
export type ExportFormat = (typeof exportFormats)[number]

/** Item extra no dropdown Baixar (ex.: PDF personalizado). Host decide o onClick. */
export type TableDownloadCustomItem = {
  id: string
  label: string
  onClick: () => void
  disabled?: boolean
}

export type TableDownload = {
  /** Ausente = JSON, CSV e Excel. Passe `[]` para só `customItems`. */
  formats?: ExportFormat[]
  /** Nome do arquivo, sem extensão. Padrão: `tableId`. */
  filename?: string
  /** Itens após os formatos built-in (com separador). */
  customItems?: TableDownloadCustomItem[]
}

export type ToolbarDependency = {
  id: string
  label: string
  onClick: () => void
  disabled?: boolean
  permission?: PermissionRequirement
  permissionMode?: PermissionMode
}

/** Instrução desta tabela. O botão abre um modal; a tabela não decide o texto. */
export type TableInfo = {
  title?: string
  content: ReactNode
}

/**
 * Origem do dado, só para o texto do rodapé.
 * A tabela não busca nem abre socket.
 */
export type OrigemDado =
  | { tipo: 'socket' }
  | { tipo: 'consulta'; lastUpdatedKey: string }
  | { tipo: 'personalizado'; texto: string }

export type DataTableMode = 'client' | 'server'

/**
 * Estado de consulta emitido em `mode="server"`.
 * A tabela não busca; o host aplica e devolve `data` + `rowCount`.
 */
export type DataTableQueryState = {
  pageIndex: number
  pageSize: number
  pageSizeMode: PageSizeMode
  sorting: SortingState
  columnFilters: ColumnFiltersState
  /** Já debounced (mesmo valor que a tabela usa no filtro). */
  globalFilter: string
}

export type DataTableProps<T extends object> = {
  tableId: string
  columns: ColumnConfig<T>[]
  data: T[]
  /**
   * `client` (padrão): filtra/ordena/pagina no browser.
   * `server`: emite `onStateChange`; host manda `data` + `rowCount`.
   */
  mode?: DataTableMode
  /** Total de linhas no servidor. Obrigatório de fato em `mode="server"`. */
  rowCount?: number
  /** Disparado quando página, filtros, ordenação ou busca mudam (só server). */
  onStateChange?: (state: DataTableQueryState) => void
  isLoading?: boolean
  error?: string | null
  emptyState?: ReactNode
  /**
   * Permite preencher a altura restante do pai (padrão `true`).
   * Só ocupa o espaço vertical quando `pageSizeMode` é `dynamic`;
   * em 10/25/50/100 a casca acompanha o conteúdo.
   * Passe `false` em embeds (card/playground) sem cadeia de altura.
   */
  preencherAltura?: boolean
  enableSelection?: boolean
  /** IDs selecionados controlados opcionalmente quando `enableSelection` é `true`. */
  selectedIds?: string[]
  /** Notificado sempre que a seleção de linhas muda (`enableSelection: true`). */
  onSelectionChange?: (selectedIds: string[], selectedRows: T[]) => void
  idKey?: string
  storage?: TableStorage
  /** Seção Baixar. `true` oferece JSON, CSV e Excel das linhas filtradas. */
  download?: boolean | TableDownload
  /** Seção de ações específicas desta tabela, entre Baixar e a seção da lista. */
  extras?: ToolbarAction[]
  /** Seção da lista, junto com dependências e Novo. */
  reload?: ToolbarReload
  dependencies?: ToolbarDependency[]
  /** Seção da lista. Abre a criação; a tabela não decide se é rota ou modal. */
  novo?: ToolbarNovo
  /** Seção própria, sempre o último botão da toolbar. */
  info?: TableInfo
  /** Pinta o fundo da linha com a classe retornada (sem afetar a opacidade do texto). Habilita o botão Cores na toolbar. */
  getRowBgClass?: (row: T) => string | undefined
  /** Opacidade inicial do fundo colorido em % (0–100). Padrão: 10. */
  rowBgOpacity?: number
  /**
   * Rota do registro (ex.: `/consultas/ticket/:id`). Usar apenas quando o registro em si
   * possui página própria: clicar com o botão do scroll na linha abre em nova guia e
   * o menu de contexto da linha ganha "Abrir em nova guia" e "Copiar link".
   */
  getRowHref?: (row: T) => string | null | undefined
  /** Obrigatória. Define o texto de atualização no rodapé. */
  origem: OrigemDado
}
