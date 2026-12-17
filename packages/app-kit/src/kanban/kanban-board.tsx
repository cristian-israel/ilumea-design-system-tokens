import {
  Badge,
  Button,
  EmptyState,
  iconClassName,
  Input,
  Skeleton,
} from '@cristian-israel/ilumea_ui'
import { AlertCircle, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'

import { OrigemNote } from '../data-table/data-source'
import { DataTableToolbarActions } from '../data-table/toolbar'
import { cn } from '../lib/cn'
import {
  evaluatePermission,
  useOptionalPermissions,
} from '../permissions/permissions-provider'
import type { KanbanBoardProps, KanbanColumnTone } from './types'

const TONE_DOT_CLASS: Record<KanbanColumnTone, string> = {
  neutral: 'bg-muted-foreground/70',
  info: 'bg-info',
  warning: 'bg-warning',
  success: 'bg-success',
  destructive: 'bg-destructive',
}

const GRID_COLS_BY_COUNT: Record<number, string> = {
  1: 'lg:grid-cols-1',
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
}

function defaultStringifyMatch<T>(item: T, normalizedQuery: string): boolean {
  if (!item || typeof item !== 'object') {
    return String(item ?? '').toLowerCase().includes(normalizedQuery)
  }
  for (const val of Object.values(item as Record<string, unknown>)) {
    if (val == null) continue
    if (
      (typeof val === 'string' || typeof val === 'number') &&
      String(val).toLowerCase().includes(normalizedQuery)
    ) {
      return true
    }
  }
  return false
}

export function KanbanBoard<T>({
  boardId,
  columns,
  getItemKey,
  renderCard,
  searchable = true,
  searchPlaceholder = 'Pesquisar no quadro...',
  searchValue,
  onSearchChange,
  filterFn,
  toolbarFilters,
  totalCount,
  isLoading = false,
  error = null,
  extras,
  reload,
  dependencies,
  novo,
  info,
  origem,
  preencherAltura = true,
  className,
}: KanbanBoardProps<T>) {
  const permissions = useOptionalPermissions()
  const canCheck = useMemo(
    () => permissions?.can ?? (() => true),
    [permissions?.can],
  )
  const [internalSearch, setInternalSearch] = useState('')

  const isControlledSearch = searchValue !== undefined
  const activeSearch = isControlledSearch ? searchValue : internalSearch
  const setSearch = (next: string) => {
    if (!isControlledSearch) setInternalSearch(next)
    onSearchChange?.(next)
  }

  const normalizedQuery = activeSearch.trim().toLowerCase()

  const filteredColumns = useMemo(() => {
    if (!normalizedQuery) return columns
    // Se o host controla searchValue e não forneceu filterFn, assume-se que o host já filtrou `columns`.
    if (isControlledSearch && !filterFn) return columns
    return columns.map((col) => ({
      ...col,
      items: col.items.filter((item) =>
        filterFn
          ? filterFn(item, normalizedQuery)
          : defaultStringifyMatch(item, normalizedQuery),
      ),
    }))
  }, [columns, normalizedQuery, isControlledSearch, filterFn])

  const visibleCount = useMemo(
    () => filteredColumns.reduce((acc, col) => acc + col.items.length, 0),
    [filteredColumns],
  )
  const rawCount = useMemo(
    () =>
      totalCount ?? columns.reduce((acc, col) => acc + col.items.length, 0),
    [totalCount, columns],
  )

  const allowedNovo = useMemo(() => {
    if (!novo) return undefined
    if (!evaluatePermission(canCheck, novo.permission, novo.permissionMode)) {
      return undefined
    }
    return novo
  }, [novo, canCheck])

  const allowedExtras = useMemo(
    () =>
      (extras ?? []).filter((action) =>
        evaluatePermission(
          canCheck,
          action.permission,
          action.permissionMode,
        ),
      ),
    [extras, canCheck],
  )

  const allowedDependencies = useMemo(
    () =>
      (dependencies ?? []).filter((dep) =>
        evaluatePermission(canCheck, dep.permission, dep.permissionMode),
      ),
    [dependencies, canCheck],
  )

  const handleReload = useMemo(() => {
    if (!reload) return undefined
    return () => {
      if (reload.requireFilter && !reload.filterApplied) {
        reload.onRequireFilter?.()
        return
      }
      reload.onClick()
    }
  }, [reload])

  const reloadDisabled = Boolean(
    reload?.disabled ||
      (reload?.requireFilter &&
        !reload.filterApplied &&
        !reload.onRequireFilter),
  )

  const gridColsClass = GRID_COLS_BY_COUNT[filteredColumns.length]
  const useFixedGrid = Boolean(gridColsClass)

  const hasToolbar = Boolean(
    searchable ||
      toolbarFilters ||
      allowedExtras.length > 0 ||
      allowedDependencies.length > 0 ||
      allowedNovo ||
      reload ||
      info,
  )

  return (
    <div
      data-slot="kanban-board"
      data-board-id={boardId}
      className={cn(
        'flex flex-col gap-3',
        preencherAltura && 'min-h-0 flex-1 lg:overflow-hidden',
        className,
      )}
    >
      {hasToolbar ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {searchable ? (
            <div className="relative w-full sm:w-64">
              <Search
                className={cn(
                  iconClassName.sm,
                  'pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground',
                )}
                aria-hidden
              />
              <Input
                value={activeSearch}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-control-sm pr-8 pl-8"
              />
              {activeSearch ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Limpar busca"
                  onClick={() => setSearch('')}
                  className="absolute top-1/2 right-1 size-6 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" aria-hidden />
                </Button>
              ) : null}
            </div>
          ) : null}

          {toolbarFilters ? (
            <div className="flex flex-wrap items-center gap-2">
              {toolbarFilters}
            </div>
          ) : null}

          <DataTableToolbarActions
            extras={allowedExtras}
            reload={handleReload}
            reloadDisabled={reloadDisabled}
            dependencies={allowedDependencies}
            novo={allowedNovo}
            info={info}
            infoModalId={`${boardId}-info-modal`}
          />
        </div>
      ) : null}

      {error ? (
        <div className="flex min-h-0 flex-1 items-center justify-center rounded-lg border border-border bg-card p-6">
          <EmptyState
            icon={<AlertCircle className="size-5" aria-hidden />}
            title="Falha ao carregar o quadro"
            description={error}
            action={
              handleReload ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={reloadDisabled}
                  onClick={handleReload}
                >
                  Tentar novamente
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div
          className={cn(
            'min-h-0 flex-1 gap-3',
            useFixedGrid
              ? cn('grid grid-cols-1 lg:overflow-hidden', gridColsClass)
              : 'flex overflow-x-auto pb-1 lg:overflow-y-hidden',
          )}
        >
          {filteredColumns.map((col) => {
            const tone = col.tone ?? 'neutral'
            const ColIcon = col.icon

            return (
              <section
                key={col.id}
                aria-label={col.title}
                className={cn(
                  'flex min-h-0 flex-col rounded-lg border border-border/70 bg-surface-inset/70',
                  !useFixedGrid && 'w-80 shrink-0',
                )}
              >
                <header className="flex shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        'size-2 shrink-0 rounded-full',
                        TONE_DOT_CLASS[tone],
                      )}
                      aria-hidden
                    />
                    {ColIcon ? (
                      <ColIcon
                        className="size-3.5 shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                    ) : null}
                    <h3 className="truncate text-label font-semibold text-foreground">
                      {col.title}
                    </h3>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {col.headerExtra}
                    <Badge variant="secondary" className="tabular-nums">
                      {isLoading ? '…' : col.items.length}
                    </Badge>
                  </div>
                </header>

                <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-2.5">
                  {isLoading ? (
                    <>
                      <Skeleton className="h-28 w-full rounded-lg" />
                      <Skeleton className="h-28 w-full rounded-lg" />
                      <Skeleton className="h-24 w-full rounded-lg" />
                    </>
                  ) : col.items.length === 0 ? (
                    <div className="flex min-h-32 items-center justify-center rounded-md border border-dashed border-border/60 px-3 py-6 text-center">
                      <p className="text-caption text-muted-foreground">
                        {col.emptyMessage ?? 'Nenhum registro nesta etapa'}
                      </p>
                    </div>
                  ) : (
                    col.items.map((item) => (
                      <div key={getItemKey(item)}>
                        {renderCard(item, col.id)}
                      </div>
                    ))
                  )}
                </div>
              </section>
            )
          })}
        </div>
      )}

      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 text-caption text-muted-foreground">
        <span className="tabular-nums">
          {isLoading
            ? 'Carregando registros...'
            : visibleCount !== rawCount
              ? `Exibindo ${visibleCount} de ${rawCount} registro(s)`
              : `${visibleCount} registro(s)`}
        </span>
        <OrigemNote origem={origem} />
      </footer>
    </div>
  )
}
