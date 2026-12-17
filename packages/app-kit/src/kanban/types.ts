import type { ReactNode } from 'react'

import type {
  OrigemDado,
  TableInfo,
  ToolbarAction,
  ToolbarDependency,
  ToolbarIcon,
  ToolbarNovo,
  ToolbarReload,
} from '../data-table/types'

export type KanbanColumnTone =
  | 'neutral'
  | 'info'
  | 'warning'
  | 'success'
  | 'destructive'

export type KanbanColumnConfig<T> = {
  id: string
  title: string
  items: T[]
  tone?: KanbanColumnTone
  icon?: ToolbarIcon
  /** Conteúdo extra opcional no cabeçalho da coluna (antes do badge de contagem). */
  headerExtra?: ReactNode
  /** Mensagem curta exibida quando a coluna não tem cards. */
  emptyMessage?: string
}

export type KanbanBoardProps<T> = {
  boardId: string
  columns: KanbanColumnConfig<T>[]
  getItemKey: (item: T) => string | number
  renderCard: (item: T, columnId: string) => ReactNode
  /** Habilita campo de busca na toolbar (padrão `true`). */
  searchable?: boolean
  searchPlaceholder?: string
  /** Estado controlado opcional do campo de busca. */
  searchValue?: string
  onSearchChange?: (value: string) => void
  /** Predicado opcional para filtrar itens das colunas pelo termo digitado na busca. */
  filterFn?: (item: T, query: string) => boolean
  /** Controles extras de filtro na toolbar (ex.: segmented controls ou selects). */
  toolbarFilters?: ReactNode
  /** Total bruto antes de filtros externos (para exibir "Exibindo X de Y" no rodapé). */
  totalCount?: number
  isLoading?: boolean
  error?: string | null
  extras?: ToolbarAction[]
  reload?: ToolbarReload
  dependencies?: ToolbarDependency[]
  novo?: ToolbarNovo
  info?: TableInfo
  /** Obrigatória. Define o texto de atualização no rodapé (mesmo contrato da DataTable). */
  origem: OrigemDado
  /** Preenche a altura útil do container pai com scroll interno por coluna (padrão `true`). */
  preencherAltura?: boolean
  className?: string
}

