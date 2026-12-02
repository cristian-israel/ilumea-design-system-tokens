import type { ComponentType, ReactNode, SVGProps } from 'react'

export type RowAction<T> = {
  title: string
  onClick: (row: T) => void
}

export type ColumnConfig<T> = {
  accessorKey: string
  title: string
  type: 'string' | 'number' | 'date' | 'boolean' | 'select' | 'action'
  disableFilter?: boolean
  disableSorting?: boolean
  onRenderCell?: (value: unknown, row: T) => ReactNode
  actions?: RowAction<T>[]
}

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
}

export type ToolbarDependency = {
  id: string
  label: string
  onClick: () => void
  disabled?: boolean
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

export type DataTableProps<T extends object> = {
  tableId: string
  columns: ColumnConfig<T>[]
  data: T[]
  isLoading?: boolean
  error?: string | null
  emptyState?: ReactNode
  preencherAltura?: boolean
  enableSelection?: boolean
  idKey?: string
  storage?: TableStorage
  toolbarActions?: ToolbarAction[]
  dependencies?: ToolbarDependency[]
  /** Opcional. Vira o último botão da toolbar e abre a instrução num modal. */
  info?: TableInfo
  /** Obrigatória. Define o texto de atualização no rodapé. */
  origem: OrigemDado
}
