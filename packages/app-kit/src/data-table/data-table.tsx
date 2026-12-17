import {
  type ColumnDef,
  type ColumnFiltersState,
  type Row,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  Button,
  Checkbox,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  EmptyState,
  iconClassName,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Skeleton,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  toast,
  useDebouncedValue,
  usePreferencesStore,
  type TableDensity,
} from '@cristian-israel/ilumea_ui'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Braces,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Columns3,
  Copy,
  Eraser,
  ExternalLink,
  Filter,
  Inbox,
  Palette,
  Link2,
  MoreHorizontal,
  RefreshCw,
  Rows3,
  Square,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'

import { copyTextToClipboard } from '../lib/clipboard'
import { cn } from '../lib/cn'
import {
  openAppHrefInNewTab,
  resolveContextNavHref,
  toAbsoluteAppUrl,
} from '../lib/context-nav-href'
import { useFinePointer } from '../lib/use-fine-pointer'
import { evaluatePermission, useOptionalPermissions } from '../permissions/permissions-provider'
import type { PermissionMode, PermissionRequirement } from '../permissions/types'
import { formatBadgeCellText } from './badge-cell'
import { createColumnFilterFn } from './column-filter-fns'
import { DataTableColumnFilter } from './data-table-column-filter'
import { OrigemNote } from './data-source'
import { type ExportColumn, downloadTable } from './export-rows'
import { browserStorage, readTableState, writeTableState } from './storage'
import { dataTableIconClassName, DataTableToolbarActions } from './toolbar'
import type { ColumnDataType, DataTableProps, ExportFormat, PageSizeMode } from './types'
import { DefaultCell } from './default-cell'
import { exportFormats } from './types'

const pageSizes: PageSizeMode[] = ['dynamic', 10, 25, 50, 100]
/** Fallback só sem `<tr>` renderizado (vazio / 1ª pintura). Com dados, mede a linha real. */
const rowHeightFallback: Record<TableDensity, number> = { comfortable: 40, compact: 32 }

function measureDynamicPageSize(shell: HTMLElement, density: TableDensity): number {
  const headerH = shell.querySelector('thead')?.getBoundingClientRect().height ?? 0
  const available = Math.max(0, shell.clientHeight - headerH)
  if (available <= 0) return 1

  const sampleRow = shell.querySelector<HTMLElement>('tbody tr[data-table-row]')
  const measured = sampleRow?.getBoundingClientRect().height ?? 0
  const rowH = measured > 0 ? measured : rowHeightFallback[density]
  return Math.max(1, Math.floor(available / rowH))
}

type RowContextTarget<T> = {
  rowId: string
  row: Row<T>
  cellValue: string
  columnTitle?: string
  /** Href de rota se o clique foi em `Link` / `data-ilumea-href` (referência, dependência). */
  targetHref?: string | null
}

/** Largura mínima legível por coluna no modo stable (px). A tabela pode passar de 100% e rolar no eixo X. */
function columnMinWidthPx(columnId: string, type?: ColumnDataType): number {
  if (columnId === '_selecao') return 52
  switch (type) {
    case 'action':
      return 56
    case 'boolean':
      return 80
    case 'number':
    case 'currency':
      return 104
    case 'date':
      return 112
    case 'dateTime':
    case 'dateTimeSecond':
      return 148
    default:
      return 140
  }
}

export function DataTable<T extends object>({
  tableId,
  columns: rawColumns,
  data,
  mode = 'client',
  rowCount,
  onStateChange,
  isLoading,
  error,
  emptyState,
  preencherAltura = true,
  enableSelection,
  selectedIds,
  onSelectionChange,
  idKey = 'id',
  storage,
  download,
  extras: rawExtras,
  reload,
  dependencies: rawDependencies,
  novo: rawNovo,
  info,
  getRowBgClass,
  rowBgOpacity: initialRowBgOpacity = 10,
  getRowHref,
  origem,
}: DataTableProps<T>) {
  const permissionsCtx = useOptionalPermissions()
  const isAllowed = useMemo(() => {
    const check = permissionsCtx?.can ?? (() => true)
    return (requirement?: PermissionRequirement, permMode?: PermissionMode) =>
      evaluatePermission(check, requirement, permMode)
  }, [permissionsCtx])

  const columns = useMemo(
    () =>
      rawColumns.flatMap((column) => {
        if (!isAllowed(column.permission, column.permissionMode)) return []
        if (column.type === 'action') {
          const allowedActions = (column.actions ?? []).filter((action) =>
            isAllowed(action.permission, action.permissionMode),
          )
          if (allowedActions.length === 0) return []
          return [{ ...column, actions: allowedActions }]
        }
        return [column]
      }),
    [rawColumns, isAllowed],
  )

  const extras = useMemo(
    () => rawExtras?.filter((item) => isAllowed(item.permission, item.permissionMode)),
    [rawExtras, isAllowed],
  )

  const dependencies = useMemo(
    () => rawDependencies?.filter((item) => isAllowed(item.permission, item.permissionMode)),
    [rawDependencies, isAllowed],
  )

  const novo = useMemo(
    () => (rawNovo && isAllowed(rawNovo.permission, rawNovo.permissionMode) ? rawNovo : undefined),
    [rawNovo, isAllowed],
  )
  const isServer = mode === 'server'
  const store = useMemo(() => storage ?? browserStorage(), [storage])
  const saved = useMemo(() => readTableState(store, tableId), [store, tableId])
  const [sorting, setSorting] = useState<SortingState>(saved.sorting)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(saved.columnVisibility)
  const [globalFilter, setGlobalFilter] = useState(saved.globalFilter)
  const debouncedGlobalFilter = useDebouncedValue(globalFilter)
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(saved.columnFilters)
  const [pageSizeMode, setPageSizeMode] = useState<PageSizeMode>(saved.pageSizeMode)
  const [rowBgEnabled, setRowBgEnabled] = useState<boolean>(saved.rowBgEnabled ?? true)
  const [rowBgOpacity, setRowBgOpacity] = useState<number>(
    saved.rowBgOpacity ?? initialRowBgOpacity,
  )
  const [pageIndex, setPageIndex] = useState(0)
  const [pageSize, setPageSize] = useState<number>(pageSizeMode === 'dynamic' ? 10 : pageSizeMode)
  const [internalRowSelection, setInternalRowSelection] = useState<RowSelectionState>({})
  const onSelectionChangeRef = useRef(onSelectionChange)
  onSelectionChangeRef.current = onSelectionChange

  const rowSelection = useMemo<RowSelectionState>(() => {
    if (selectedIds === undefined) return internalRowSelection
    const next: RowSelectionState = {}
    for (const id of selectedIds) next[id] = true
    return next
  }, [selectedIds, internalRowSelection])

  const handleRowSelectionChange = (
    updater: RowSelectionState | ((old: RowSelectionState) => RowSelectionState),
  ) => {
    const next = typeof updater === 'function' ? updater(rowSelection) : updater
    if (selectedIds === undefined) {
      setInternalRowSelection(next)
    }
    if (onSelectionChangeRef.current) {
      const ids = Object.keys(next).filter((k) => next[k])
      const idSet = new Set(ids)
      const selectedRows = data.filter((row, idx) =>
        idSet.has(String((row as Record<string, unknown>)[idKey] ?? idx)),
      )
      onSelectionChangeRef.current(ids, selectedRows)
    }
  }
  const [contextTarget, setContextTarget] = useState<RowContextTarget<T> | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const onStateChangeRef = useRef(onStateChange)
  onStateChangeRef.current = onStateChange
  const density = usePreferencesStore((state) => state.preferences.tableDensity)
  const tableGridVertical = usePreferencesStore((state) => state.preferences.tableGridVertical)
  const tableGridHorizontal = usePreferencesStore(
    (state) => state.preferences.tableGridHorizontal,
  )
  const tableColumnLayout = usePreferencesStore((state) => state.preferences.tableColumnLayout)

  useEffect(() => {
    writeTableState(store, tableId, {
      sorting,
      columnVisibility,
      globalFilter,
      columnFilters,
      pageSizeMode,
      ...(getRowBgClass ? { rowBgEnabled, rowBgOpacity } : {}),
    })
  }, [
    store,
    tableId,
    sorting,
    columnVisibility,
    globalFilter,
    columnFilters,
    pageSizeMode,
    getRowBgClass,
    rowBgEnabled,
    rowBgOpacity,
  ])

  useEffect(() => {
    setPageIndex(0)
  }, [debouncedGlobalFilter, sorting, columnFilters])

  useEffect(() => {
    if (!isServer) return
    onStateChangeRef.current?.({
      pageIndex,
      pageSize,
      pageSizeMode,
      sorting,
      columnFilters,
      globalFilter: debouncedGlobalFilter,
    })
  }, [
    isServer,
    pageIndex,
    pageSize,
    pageSizeMode,
    sorting,
    columnFilters,
    debouncedGlobalFilter,
  ])

  // Altura cheia só no Dinâmico. Fixo (10/25/…) acompanha o conteúdo.
  const alturaCheia = preencherAltura && pageSizeMode === 'dynamic'

  useLayoutEffect(() => {
    // Dinâmico só com altura travada. Sem alturaCheia o miolo cresce com as
    // linhas e o ResizeObserver entra em loop e estoura a mesa operacional.
    if (!alturaCheia) {
      setPageSize(pageSizeMode === 'dynamic' ? 10 : pageSizeMode)
      return
    }
    const node = scrollRef.current
    if (!node) return
    const measure = () => {
      const next = measureDynamicPageSize(node, density)
      setPageSize((prev) => (prev === next ? prev : next))
    }
    measure()
    // Remede após layout das linhas reais (altura do fallback ≠ altura pintada).
    const raf = requestAnimationFrame(measure)
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [pageSizeMode, density, isLoading, data.length, alturaCheia])

  const skeletonCount = Math.max(pageSize, 1)

  const columnDefs = useMemo<ColumnDef<T>[]>(() => {
    const defs: ColumnDef<T>[] = columns.map((column) => ({
      id: column.accessorKey,
      accessorFn: (row) => (row as Record<string, unknown>)[column.accessorKey],
      header: column.title,
      enableSorting: column.type !== 'action' && !column.disableSorting,
      enableColumnFilter: column.type !== 'action' && !column.disableFilter,
      enableHiding: column.type !== 'action',
      cell: ({ row, getValue }) => {
        if (column.type === 'action') {
          const visibleActions = (column.actions ?? []).filter((action) => !action.hidden?.(row.original))
          if (visibleActions.length === 0) return null
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Ações">
                  <MoreHorizontal className={dataTableIconClassName} aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {visibleActions.map((action) => {
                  const href = action.href?.(row.original)
                  if (href) {
                    return (
                      <DropdownMenuItem key={action.title} asChild>
                        <Link to={href}>{action.title}</Link>
                      </DropdownMenuItem>
                    )
                  }
                  return (
                    <DropdownMenuItem
                      key={action.title}
                      onSelect={() => action.onClick?.(row.original)}
                    >
                      {action.title}
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          )
        }
        const value = getValue()
        return column.onRenderCell ? (
          column.onRenderCell(value, row.original)
        ) : (
          <DefaultCell
            value={value}
            type={column.type}
            row={row.original}
            badges={column.badges}
          />
        )
      },
      filterFn: createColumnFilterFn(column.type),
    }))

    if (enableSelection) {
      defs.unshift({
        id: '_selecao',
        enableSorting: false,
        enableHiding: false,
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)}
            aria-label="Selecionar página"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(checked === true)}
            aria-label="Selecionar linha"
          />
        ),
      })
    }

    return defs
  }, [columns, enableSelection])

  const serverRowCount = rowCount ?? 0

  const table = useReactTable<T>({
    data,
    columns: columnDefs,
    state: {
      sorting,
      columnVisibility,
      globalFilter: debouncedGlobalFilter,
      columnFilters,
      rowSelection,
      pagination: { pageIndex, pageSize },
    },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: handleRowSelectionChange,
    onPaginationChange: (updater) => {
      const next = typeof updater === 'function' ? updater({ pageIndex, pageSize }) : updater
      setPageIndex(next.pageIndex)
      if (!isServer || pageSizeMode === 'dynamic') {
        setPageSize(next.pageSize)
      }
    },
    manualPagination: isServer,
    manualSorting: isServer,
    manualFiltering: isServer,
    rowCount: isServer ? serverRowCount : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getFacetedRowModel: isServer ? undefined : getFacetedRowModel(),
    getFacetedUniqueValues: isServer ? undefined : getFacetedUniqueValues(),
    getPaginationRowModel: getPaginationRowModel(),
    getRowId: (row, index) => String((row as Record<string, unknown>)[idKey] ?? index),
    globalFilterFn: (row, _columnId, filterValue: string) => {
      if (isServer) return true
      const configById = new Map(columns.map((column) => [column.accessorKey, column]))
      const haystack = row
        .getVisibleCells()
        .map((cell) => {
          const config = configById.get(cell.column.id)
          return formatBadgeCellText(
            cell.getValue(),
            config?.type ?? 'string',
            row.original,
            config?.badges,
          )
        })
        .join(' ')
      return haystack.toLowerCase().includes(String(filterValue).toLowerCase())
    },
  })

  const rows = table.getRowModel().rows
  const rowActions = useMemo(
    () =>
      columns.filter((column) => column.type === 'action').flatMap((column) => column.actions ?? []),
    [columns],
  )
  const finePointer = useFinePointer()
  const reloadNeedsFilter = Boolean(reload?.requireFilter && !reload.filterApplied)
  const reloadBlockedByFilter = Boolean(reloadNeedsFilter && !reload?.onRequireFilter)
  const reloadDisabled = Boolean(reload?.disabled || isLoading || reloadBlockedByFilter)
  const reloadTooltip = reloadNeedsFilter
    ? reload?.onRequireFilter
      ? 'Aplique um filtro para recarregar'
      : 'Aplique um filtro antes de recarregar'
    : 'Recarregar'
  const handleReload = reload
    ? () => {
        if (reloadNeedsFilter && reload.onRequireFilter) {
          reload.onRequireFilter()
          return
        }
        reload.onClick()
      }
    : undefined
  const canContextReload = Boolean(
    reload && (reload.contextMenu ?? origem.tipo === 'consulta'),
  )
  const hasRowContextMenu = !isLoading && !error && rows.length > 0
  const hasTableContextMenu = finePointer && (hasRowContextMenu || canContextReload)
  const pad = density === 'compact' ? 'py-1' : 'py-2.5'
  const visibleLeafColumns = table.getVisibleLeafColumns()
  const stableColumnWidths =
    tableColumnLayout === 'stable'
      ? visibleLeafColumns.map((column) => {
          const config = columns.find((item) => item.accessorKey === column.id)
          return columnMinWidthPx(column.id, config?.type)
        })
      : null
  const stableTableMinWidth = stableColumnWidths?.reduce((sum, width) => sum + width, 0) ?? 0
  const gridCell =
    tableGridVertical || tableGridHorizontal
      ? cn(
          tableGridVertical && 'border-r border-border',
          tableGridHorizontal && 'border-b border-border',
        )
      : undefined
  const canClearFilters =
    columnFilters.length > 0 ||
    Boolean(globalFilter) ||
    sorting.length > 0 ||
    Object.keys(columnVisibility).length > 0 ||
    Object.keys(rowSelection).length > 0

  const clearFilters = () => {
    setGlobalFilter('')
    setColumnFilters([])
    setSorting([])
    setColumnVisibility({})
    handleRowSelectionChange({})
    setPageIndex(0)
  }

  const contextActions = contextTarget
    ? rowActions.filter((action) => !action.hidden?.(contextTarget.row.original))
    : []

  const showStatusPanel = !isLoading && (Boolean(error) || rows.length === 0)
  const emptyPanel = error ? (
    <EmptyState
      icon={<Inbox className={iconClassName.lg} aria-hidden />}
      title="Não foi possível carregar"
      description={error}
    />
  ) : typeof emptyState === 'string' || emptyState == null ? (
    <EmptyState
      icon={<Inbox className={iconClassName.lg} aria-hidden />}
      title={typeof emptyState === 'string' ? emptyState : 'Nenhum registro'}
      description="Ajuste os filtros ou recarregue a lista."
    />
  ) : (
    <EmptyState
      icon={<Inbox className={iconClassName.lg} aria-hidden />}
      title="Nenhum registro"
      description={emptyState}
    />
  )

  return (
    <div className={alturaCheia ? 'flex h-full min-h-0 flex-col gap-3' : 'flex flex-col gap-3'}>
      <div className="flex min-h-control-sm flex-wrap items-center gap-2">
        <Input
          value={globalFilter}
          onChange={(event) => setGlobalFilter(event.target.value)}
          placeholder="Buscar"
          className="h-control-sm max-w-xs text-caption"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Columns3 className={dataTableIconClassName} aria-hidden />
              Colunas
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {table
              .getAllLeafColumns()
              .filter((column) => column.getCanHide())
              .map((column) => (
                <DropdownMenuItem
                  key={column.id}
                  className="gap-2"
                  onSelect={(event) => {
                    event.preventDefault()
                    column.toggleVisibility(!column.getIsVisible())
                  }}
                >
                  <Switch
                    size="sm"
                    checked={column.getIsVisible()}
                    className="pointer-events-none"
                    tabIndex={-1}
                    aria-hidden
                  />
                  {String(column.columnDef.header)}
                </DropdownMenuItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
        {getRowBgClass ? (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <Palette className={dataTableIconClassName} aria-hidden />
                Cores
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-60 space-y-3" align="start">
              <div className="flex items-center justify-between gap-2">
                <span className="text-label text-foreground">Cor de fundo</span>
                <Switch
                  size="sm"
                  checked={rowBgEnabled}
                  onCheckedChange={setRowBgEnabled}
                  aria-label="Ativar cor de fundo das linhas"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-caption text-muted-foreground">
                  <span>Opacidade</span>
                  <span>{Math.round(rowBgOpacity)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  disabled={!rowBgEnabled}
                  value={rowBgOpacity}
                  onChange={(event) => setRowBgOpacity(Number(event.target.value))}
                  aria-label="Opacidade da cor de fundo das linhas"
                  className="h-1.5 w-full cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            </PopoverContent>
          </Popover>
        ) : null}
        {canClearFilters ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Limpar filtros"
                onClick={clearFilters}
              >
                <Eraser className={dataTableIconClassName} aria-hidden />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Limpar filtros</TooltipContent>
          </Tooltip>
        ) : null}
        <DataTableToolbarActions
          downloadFormats={
            download
              ? download === true
                ? [...exportFormats]
                : download.formats
                  ? download.formats
                  : [...exportFormats]
              : undefined
          }
          onDownload={
            download
              ? (format: ExportFormat) => {
                  const exportColumns: ExportColumn[] = table
                    .getVisibleLeafColumns()
                    .flatMap((column) => {
                      const config = columns.find((item) => item.accessorKey === column.id)
                      if (!config || config.type === 'action') return []
                      return [
                        {
                          key: config.accessorKey,
                          title: config.title,
                          type: config.type,
                          badges: config.badges,
                        },
                      ]
                    })
                  const filename =
                    download && download !== true ? (download.filename ?? tableId) : tableId
                  const exportRows = isServer
                    ? data.map((row) => row as Record<string, unknown>)
                    : table
                        .getFilteredRowModel()
                        .rows.map((row) => row.original as Record<string, unknown>)
                  downloadTable(format, filename, exportColumns, exportRows)
                }
              : undefined
          }
          downloadCustomItems={
            download && download !== true ? download.customItems : undefined
          }
          extras={extras}
          reload={handleReload}
          reloadDisabled={reloadDisabled}
          reloadTooltip={reloadTooltip}
          dependencies={dependencies}
          novo={novo}
          info={info}
          infoModalId={`tabela-info:${tableId}`}
        />
      </div>

      <div
        ref={scrollRef}
        className={
          alturaCheia
            ? 'flex min-h-0 flex-1 flex-col overflow-auto overscroll-contain rounded-lg border border-border bg-surface-inset/60'
            : 'overflow-x-auto rounded-lg border border-border bg-surface-inset/60'
        }
      >
        <ContextMenu
          onOpenChange={(open) => {
            if (!open) setContextTarget(null)
          }}
        >
          <ContextMenuTrigger
            asChild
            disabled={!hasTableContextMenu}
            onContextMenu={(event) => {
              if (hasTableContextMenu) event.stopPropagation()
            }}
          >
            <div
              className={cn(
                (alturaCheia || showStatusPanel) && 'flex min-h-0 flex-1 flex-col',
              )}
            >
              <Table
                className={cn(
                  'border-separate border-spacing-0',
                  tableColumnLayout === 'stable' && 'table-fixed min-w-full',
                )}
                style={
                  tableColumnLayout === 'stable' && stableTableMinWidth > 0
                    ? { width: `max(100%, ${stableTableMinWidth}px)` }
                    : undefined
                }
              >
                <TableHeader className="sticky top-0 z-10">
                  {table.getHeaderGroups().map((group) => (
                    <TableRow key={group.id}>
                      {group.headers.map((header, headerIndex) => {
                        const column = columns.find((item) => item.accessorKey === header.column.id)
                        const stableWidth = stableColumnWidths?.[headerIndex]
                        return (
                          <TableHead
                            key={header.id}
                            className={cn('min-w-0 bg-surface-inset/95 backdrop-blur-sm', gridCell)}
                            style={
                              stableWidth != null
                                ? { width: stableWidth, minWidth: stableWidth }
                                : undefined
                            }
                          >
                            {header.isPlaceholder ? null : (
                              <div className="flex min-h-control-xs items-center gap-0.5">
                                {header.column.getCanSort() ? (
                                  <button
                                    type="button"
                                    className="inline-flex h-control-xs max-w-full items-center gap-1 rounded-md px-1 text-label text-muted-foreground hover:bg-muted hover:text-foreground"
                                    onClick={header.column.getToggleSortingHandler()}
                                  >
                                    <span className="truncate">
                                      {flexRender(header.column.columnDef.header, header.getContext())}
                                    </span>
                                    {header.column.getIsSorted() === 'asc' ? (
                                      <ArrowUp className={cn(dataTableIconClassName, 'shrink-0')} aria-hidden />
                                    ) : header.column.getIsSorted() === 'desc' ? (
                                      <ArrowDown className={cn(dataTableIconClassName, 'shrink-0')} aria-hidden />
                                    ) : (
                                      <ArrowUpDown
                                        className={cn(dataTableIconClassName, 'shrink-0 opacity-60')}
                                        aria-hidden
                                      />
                                    )}
                                  </button>
                                ) : (
                                  <span className="truncate px-1 text-label">
                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                  </span>
                                )}
                                {header.column.getCanFilter() && column ? (
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-label={`Filtrar ${column.title}`}
                                        className={
                                          header.column.getIsFiltered()
                                            ? 'text-foreground'
                                            : 'text-muted-foreground'
                                        }
                                      >
                                        <Filter className={dataTableIconClassName} aria-hidden />
                                      </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-64">
                                      <DataTableColumnFilter
                                        column={column}
                                        tableColumn={header.column}
                                        onFilterApplied={() => setPageIndex(0)}
                                      />
                                    </PopoverContent>
                                  </Popover>
                                ) : null}
                              </div>
                            )}
                          </TableHead>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableHeader>
                {isLoading || rows.length > 0 ? (
                  <TableBody>
                    {isLoading
                      ? Array.from({ length: skeletonCount }, (_, index) => (
                          <TableRow
                            key={index}
                            data-table-row=""
                            style={{ height: rowHeightFallback[density] }}
                          >
                            {table.getVisibleLeafColumns().map((column) => (
                              <TableCell
                                key={column.id}
                                className={cn('min-w-0', pad, gridCell)}
                              >
                                <Skeleton
                                  className={cn(
                                    'w-full',
                                    density === 'compact' ? 'h-3' : 'h-4',
                                  )}
                                />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      : rows.map((row) => {
                          const rowBgClass = rowBgEnabled ? getRowBgClass?.(row.original) : undefined
                          const overlayOpacity = Math.min(100, Math.max(0, rowBgOpacity)) / 100
                          const rowHref = getRowHref?.(row.original) ?? null
                          const isInteractiveTarget = (target: EventTarget | null) =>
                            target instanceof Element &&
                            Boolean(
                              target.closest(
                                'a, button, input, select, textarea, [role="button"], [role="menuitem"]',
                              ),
                            )
                          return (
                            <TableRow
                              key={row.id}
                              data-table-row=""
                              data-state={row.getIsSelected() ? 'selected' : undefined}
                              className={cn(
                                'transition-colors hover:bg-foreground/4',
                                contextTarget?.rowId === row.id && 'bg-muted/60 hover:bg-muted/60',
                              )}
                              onMouseDown={
                                rowHref
                                  ? (event) => {
                                      if (event.button === 1 && !isInteractiveTarget(event.target)) {
                                        event.preventDefault()
                                      }
                                    }
                                  : undefined
                              }
                              onAuxClick={
                                rowHref
                                  ? (event) => {
                                      if (event.button === 1 && !isInteractiveTarget(event.target)) {
                                        event.preventDefault()
                                        openAppHrefInNewTab(rowHref)
                                      }
                                    }
                                  : undefined
                              }
                            >
                              {row.getVisibleCells().map((cell) => (
                                <TableCell
                                  key={cell.id}
                                  className={cn(
                                    'min-w-0 overflow-hidden',
                                    rowBgClass && 'relative',
                                    pad,
                                    gridCell,
                                  )}
                                  onContextMenu={(event) => {
                                    const config = columns.find(
                                      (item) => item.accessorKey === cell.column.id,
                                    )
                                    const isDataColumn = Boolean(config && config.type !== 'action')
                                    let cellValue = ''
                                    if (isDataColumn && config) {
                                      cellValue = formatBadgeCellText(
                                        cell.getValue(),
                                        config.type,
                                        row.original,
                                        config.badges,
                                      ).trim()
                                      if (!cellValue) {
                                        cellValue = event.currentTarget.textContent?.trim() ?? ''
                                      }
                                    }
                                    setContextTarget({
                                      rowId: row.id,
                                      row,
                                      cellValue,
                                      columnTitle: isDataColumn ? config?.title : undefined,
                                      targetHref: resolveContextNavHref(event.target) ?? rowHref,
                                    })
                                  }}
                                >
                                  {rowBgClass ? (
                                    <span
                                      aria-hidden
                                      className={cn('pointer-events-none absolute inset-0', rowBgClass)}
                                      style={{ opacity: overlayOpacity }}
                                    />
                                  ) : null}
                                  {rowBgClass ? (
                                    <div className="relative z-10">
                                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </div>
                                  ) : (
                                    flexRender(cell.column.columnDef.cell, cell.getContext())
                                  )}
                                </TableCell>
                              ))}
                            </TableRow>
                          )
                        })}
                  </TableBody>
                ) : null}
              </Table>
              {showStatusPanel ? (
                <div
                  role="status"
                  className={cn(
                    'flex items-center justify-center px-4',
                    alturaCheia ? 'min-h-0 flex-1' : 'min-h-48',
                  )}
                >
                  {emptyPanel}
                </div>
              ) : null}
            </div>
          </ContextMenuTrigger>
          {contextTarget || canContextReload ? (
            <ContextMenuContent className="w-56">
              {contextTarget ? (
                <>
                  {contextActions.length > 0 ? (
                    <>
                      <ContextMenuLabel>Ações do registro</ContextMenuLabel>
                      {contextActions.map((action) => {
                        const href = action.href?.(contextTarget.row.original)
                        if (href) {
                          return (
                            <ContextMenuItem key={action.title} asChild>
                              <Link to={href}>{action.title}</Link>
                            </ContextMenuItem>
                          )
                        }
                        return (
                          <ContextMenuItem
                            key={action.title}
                            onSelect={() => action.onClick?.(contextTarget.row.original)}
                          >
                            {action.title}
                          </ContextMenuItem>
                        )
                      })}
                      <ContextMenuSeparator />
                    </>
                  ) : null}
                  {contextTarget.targetHref ? (
                    <>
                      <ContextMenuItem
                        onSelect={() => openAppHrefInNewTab(contextTarget.targetHref!)}
                      >
                        <ExternalLink className={dataTableIconClassName} aria-hidden />
                        Abrir em nova guia
                      </ContextMenuItem>
                      <ContextMenuItem
                        onSelect={() => {
                          void copyTextToClipboard(
                            toAbsoluteAppUrl(contextTarget.targetHref!),
                          ).then((ok) => {
                            if (ok) toast.success('Link copiado')
                          })
                        }}
                      >
                        <Link2 className={dataTableIconClassName} aria-hidden />
                        Copiar link
                      </ContextMenuItem>
                      <ContextMenuSeparator />
                    </>
                  ) : null}
                  {contextTarget.cellValue ? (
                    <ContextMenuItem
                      onSelect={() => {
                        void copyTextToClipboard(contextTarget.cellValue).then((ok) => {
                          if (ok) toast.success('Dado copiado')
                        })
                      }}
                    >
                      <Copy className={dataTableIconClassName} aria-hidden />
                      <span className="truncate">
                        {contextTarget.columnTitle
                          ? `Copiar ${contextTarget.columnTitle}`
                          : 'Copiar dado'}
                      </span>
                    </ContextMenuItem>
                  ) : null}
                  <ContextMenuItem
                    onSelect={() => {
                      const rowText = table
                        .getVisibleLeafColumns()
                        .flatMap((column) => {
                          const config = columns.find((item) => item.accessorKey === column.id)
                          if (!config || config.type === 'action') return []
                          return [
                            formatBadgeCellText(
                              (contextTarget.row.original as Record<string, unknown>)[
                                config.accessorKey
                              ],
                              config.type,
                              contextTarget.row.original,
                              config.badges,
                            ),
                          ]
                        })
                        .join('\t')
                      void copyTextToClipboard(rowText).then((ok) => {
                        if (ok) toast.success('Linha copiada')
                      })
                    }}
                  >
                    <Rows3 className={dataTableIconClassName} aria-hidden />
                    Copiar linha
                  </ContextMenuItem>
                  <ContextMenuItem
                    onSelect={() => {
                      void copyTextToClipboard(
                        JSON.stringify(contextTarget.row.original, null, 2),
                      ).then((ok) => {
                        if (ok) toast.success('Linha copiada (JSON)')
                      })
                    }}
                  >
                    <Braces className={dataTableIconClassName} aria-hidden />
                    Copiar linha (JSON)
                  </ContextMenuItem>
                  {enableSelection ? (
                    <>
                      <ContextMenuSeparator />
                      <ContextMenuItem onSelect={() => contextTarget.row.toggleSelected()}>
                        {contextTarget.row.getIsSelected() ? (
                          <Square className={dataTableIconClassName} aria-hidden />
                        ) : (
                          <CheckSquare className={dataTableIconClassName} aria-hidden />
                        )}
                        {contextTarget.row.getIsSelected()
                          ? 'Desmarcar linha'
                          : 'Selecionar linha'}
                      </ContextMenuItem>
                    </>
                  ) : null}
                </>
              ) : null}
              {canContextReload ? (
                <>
                  {contextTarget ? <ContextMenuSeparator /> : null}
                  <ContextMenuItem
                    disabled={reloadDisabled}
                    onSelect={() => {
                      if (reloadDisabled) return
                      handleReload?.()
                    }}
                  >
                    <RefreshCw className={dataTableIconClassName} aria-hidden />
                    {reloadTooltip}
                  </ContextMenuItem>
                </>
              ) : null}
            </ContextMenuContent>
          ) : null}
        </ContextMenu>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-caption text-muted-foreground">
        <span>
          {isServer ? serverRowCount : table.getFilteredRowModel().rows.length} linhas
          {enableSelection ? ` · ${Object.keys(rowSelection).length} selecionadas` : ''}
        </span>
        <OrigemNote origem={origem} />
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                {pageSizeMode === 'dynamic' ? 'Dinâmico' : `${pageSizeMode} / página`}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {pageSizes.map((size) => (
                <DropdownMenuItem
                  key={String(size)}
                  onSelect={() => {
                    setPageSizeMode(size)
                    setPageIndex(0)
                  }}
                >
                  {size === 'dynamic' ? 'Dinâmico' : String(size)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            variant="outline"
            size="icon-sm"
            className="hidden lg:inline-flex"
            disabled={!table.getCanPreviousPage()}
            aria-label="Ir para a primeira página"
            onClick={() => table.setPageIndex(0)}
          >
            <ChevronsLeft className={dataTableIconClassName} aria-hidden />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            disabled={!table.getCanPreviousPage()}
            aria-label="Página anterior"
            onClick={() => table.previousPage()}
          >
            <ChevronLeft className={dataTableIconClassName} aria-hidden />
          </Button>
          <span>
            {table.getState().pagination.pageIndex + 1} / {Math.max(table.getPageCount(), 1)}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            disabled={!table.getCanNextPage()}
            aria-label="Próxima página"
            onClick={() => table.nextPage()}
          >
            <ChevronRight className={dataTableIconClassName} aria-hidden />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            className="hidden lg:inline-flex"
            disabled={!table.getCanNextPage()}
            aria-label="Ir para a última página"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
          >
            <ChevronsRight className={dataTableIconClassName} aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  )
}
