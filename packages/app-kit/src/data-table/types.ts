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

/** Como a tela trouxe as linhas. A tabela não busca nem abre socket. */
export type DataSourceKind = 'socket' | 'request' | 'other'

export type DataSource = {
  kind: DataSourceKind
  /**
   * Chave que o projeto grava com `setLastUpdate` quando a carga termina.
   * Socket não usa a data no texto do rodapé.
   */
  lastUpdatedKey?: string
  /** Texto do rodapé quando `kind` é `other`. */
  label?: string
}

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
  /** Origem das linhas. Sem isso, o rodapé não fala de atualização. */
  dataSource?: DataSource
}
