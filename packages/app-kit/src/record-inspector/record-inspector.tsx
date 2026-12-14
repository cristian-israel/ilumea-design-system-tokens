import {
  Badge,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  toast,
} from '@cristian-israel/ilumea_ui'
import { Check, ChevronRight, Copy } from 'lucide-react'
import { useCallback, useMemo, useState, type MouseEvent, type ReactNode } from 'react'
import { ColumnBadgeView, resolveColumnBadge } from '../data-table/badge-cell'
import type { ColumnBadgeConfig } from '../data-table/types'
import { copyTextToClipboard } from '../lib/clipboard'
import { cn } from '../lib/cn'
import {
  defaultInspectKeyLabel,
  detectInspectKind,
  formatInspectDate,
  isEmptyComplex,
  isPlainRecord,
  normalizeInspectKey,
} from './format'
import {
  classifyRecordInspectorEntry,
  DEFAULT_LONG_TEXT_THRESHOLD,
  resolveRecordInspectorColumns,
  splitEntriesInHalf,
  type RecordInspectorEntry,
} from './layout'
import type {
  RecordInspectorLookup,
  RecordInspectorMapValue,
  RecordInspectorProps,
} from './types'

type NodeProps = {
  data: unknown
  className?: string
  depth: number
  path: string[]
  rootColumns?: 1 | 2
  excludeKeys?: string[]
  excludeSubKeys?: string[]
  excludeInvalids?: boolean
  hideEmptyComplex?: boolean
  maxDepth?: number
  mapValues?: RecordInspectorMapValue[]
  badges?: ColumnBadgeConfig<unknown>
  lookups?: RecordInspectorLookup[]
  rootData?: unknown
  showCopy?: boolean
  longTextThreshold?: number
}

function resolveMapping(
  key: string | undefined,
  mapValues: RecordInspectorMapValue[] | undefined,
): RecordInspectorMapValue | undefined {
  if (!key || !mapValues?.length) return undefined
  const needle = normalizeInspectKey(key)
  return mapValues.find((item) => normalizeInspectKey(item.key) === needle)
}

function resolveLookup(
  key: string | undefined,
  lookups: RecordInspectorLookup[] | undefined,
): RecordInspectorLookup | undefined {
  if (!key || !lookups?.length) return undefined
  return lookups.find((item) => item.matchKey(key))
}

function fieldLabel(
  key: string,
  mapping: RecordInspectorMapValue | undefined,
  lookup: RecordInspectorLookup | undefined,
): string {
  return mapping?.label ?? lookup?.label ?? defaultInspectKeyLabel(key)
}

/** Alinhado a `DefaultCell` boolean da DataTable. */
function coerceBoolean(value: unknown): boolean | null {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') {
    if (value === 1) return true
    if (value === 0) return false
    return null
  }
  if (typeof value === 'string') {
    const s = value.trim().toLowerCase()
    if (s === 'true' || s === '1') return true
    if (s === 'false' || s === '0') return false
  }
  return null
}

function CopyValueButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)

  const onCopy = useCallback(
    async (event: MouseEvent) => {
      event.stopPropagation()
      const ok = await copyTextToClipboard(value)
      if (!ok) {
        toast.error('Não foi possível copiar')
        return
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    },
    [value],
  )

  return (
    <button
      type="button"
      onClick={(event) => void onCopy(event)}
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground group-hover/value:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label="Copiar valor"
    >
      {copied ? (
        <Check className="size-3.5 text-success" aria-hidden />
      ) : (
        <Copy className="size-3.5" aria-hidden />
      )}
    </button>
  )
}

function EmptyValue() {
  return <span className="text-body text-muted-foreground">—</span>
}

function formatScalarLabel(value: unknown): string {
  const asBool = coerceBoolean(value)
  if (asBool !== null) return asBool ? 'Sim' : 'Não'
  const kind = detectInspectKind(value)
  if (kind === 'null') return '—'
  if (kind === 'date') return formatInspectDate(value) ?? String(value)
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value.toLocaleString('pt-BR', { useGrouping: false })
  }
  if (value == null) return '—'
  if (typeof value === 'string' && value.trim() === '') return '—'
  return String(value)
}

function LookupValue({
  name,
  rawId,
  showRawId,
  showCopy,
}: {
  name: string
  rawId: string
  showRawId: boolean
  showCopy: boolean
}) {
  return (
    <div className="group/value flex min-w-0 items-start gap-1.5">
      <div className="min-w-0 flex-1">
        <p className="break-words text-body text-foreground/80">{name}</p>
        {showRawId && rawId ? (
          <p className="mt-0.5 break-all text-caption text-muted-foreground">{rawId}</p>
        ) : null}
      </div>
      {showCopy && rawId ? <CopyValueButton value={rawId} /> : null}
    </div>
  )
}

function PrimitiveValue({
  value,
  showCopy,
  badges,
}: {
  value: unknown
  showCopy: boolean
  badges?: ColumnBadgeConfig<unknown>
}) {
  if (value === null || value === undefined) return <EmptyValue />

  const badge = badges ? resolveColumnBadge(value, undefined, badges) : null
  if (badge) {
    const fallback = formatScalarLabel(value)
    return <ColumnBadgeView item={badge} fallbackText={fallback === '—' ? '' : fallback} />
  }

  const asBool = coerceBoolean(value)
  if (asBool !== null) {
    return (
      <Badge variant={asBool ? 'info' : 'destructive'}>{asBool ? 'Sim' : 'Não'}</Badge>
    )
  }

  const kind = detectInspectKind(value)

  if (kind === 'url' && typeof value === 'string') {
    return (
      <div className="group/value flex min-w-0 items-start gap-1.5">
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          className="min-w-0 flex-1 break-all text-body text-foreground/80 underline decoration-border underline-offset-2 hover:text-foreground hover:decoration-foreground"
        >
          {value}
        </a>
        {showCopy ? <CopyValueButton value={value} /> : null}
      </div>
    )
  }

  if (kind === 'email' && typeof value === 'string') {
    return (
      <div className="group/value flex min-w-0 items-start gap-1.5">
        <a
          href={`mailto:${value}`}
          className="min-w-0 flex-1 break-all text-body text-foreground/80 underline decoration-border underline-offset-2 hover:text-foreground hover:decoration-foreground"
        >
          {value}
        </a>
        {showCopy ? <CopyValueButton value={value} /> : null}
      </div>
    )
  }

  const text = formatScalarLabel(value)
  if (text === '—' || text.trim() === '') return <EmptyValue />

  return (
    <div className="group/value flex min-w-0 items-start gap-1.5">
      <span
        className={cn(
          'min-w-0 flex-1 whitespace-pre-wrap break-words text-body text-foreground/80 [overflow-wrap:anywhere]',
          kind === 'number' && 'tabular-nums',
        )}
      >
        {text}
      </span>
      {showCopy ? <CopyValueButton value={text} /> : null}
    </div>
  )
}

function ScalarChips({
  items,
  showCopy,
}: {
  items: unknown[]
  showCopy: boolean
}) {
  if (items.length === 0) return <EmptyValue />

  const copyText = items.map((item) => formatScalarLabel(item)).join(', ')

  return (
    <div className="group/value flex min-w-0 items-start gap-1.5">
      <div className="flex min-w-0 flex-1 flex-wrap gap-1">
        {items.map((item, index) => {
          const asBool = coerceBoolean(item)
          if (asBool !== null) {
            return (
              <Badge key={`${index}-bool`} variant={asBool ? 'info' : 'destructive'}>
                {asBool ? 'Sim' : 'Não'}
              </Badge>
            )
          }
          const label = formatScalarLabel(item)
          return (
            <Badge key={`${index}-${label}`} variant="secondary" className="max-w-full truncate">
              {label}
            </Badge>
          )
        })}
      </div>
      {showCopy && copyText ? <CopyValueButton value={copyText} /> : null}
    </div>
  )
}

function complexSummary(value: unknown, kind: 'object' | 'array'): string {
  if (kind === 'array' && Array.isArray(value)) {
    const n = value.length
    return n === 1 ? '1 item' : `${n} itens`
  }
  if (isPlainRecord(value)) {
    const n = Object.keys(value).length
    return n === 1 ? '1 campo' : `${n} campos`
  }
  return ''
}

function NestedBranch({
  label,
  summary,
  defaultOpen,
  children,
}: {
  label: string
  summary: string
  defaultOpen: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="min-w-0">
      <CollapsibleTrigger
        type="button"
        className="group/branch flex w-full min-w-0 items-center gap-2 rounded-md px-1 py-1 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ChevronRight
          className={cn(
            'size-3.5 shrink-0 text-muted-foreground transition-transform duration-150',
            open && 'rotate-90',
          )}
          aria-hidden
        />
        <span className="min-w-0 truncate text-caption text-muted-foreground/90">{label}</span>
        {summary ? (
          <span className="ml-auto shrink-0 text-caption tabular-nums text-muted-foreground/80">
            {summary}
          </span>
        ) : null}
      </CollapsibleTrigger>
      <CollapsibleContent className="min-w-0 overflow-hidden">
        <div className="mt-1 min-w-0 border-l border-border pl-3">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}

/** Fundo do valor — só `surface-inset`, sem borda. */
function ValueSurface({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'min-w-0 overflow-hidden rounded-md border-0 bg-surface-inset px-2.5 py-1.5 shadow-none',
        className,
      )}
    >
      {children}
    </div>
  )
}

function FieldRow({
  label,
  children,
  stacked,
}: {
  label: string
  children: ReactNode
  /** Complexo: label vira o próprio gatilho; não usa grid chave/valor. */
  stacked?: boolean
}) {
  if (stacked) {
    return <div className="min-w-0 py-2">{children}</div>
  }

  return (
    <div className="grid w-full min-w-0 grid-cols-[minmax(0,9rem)_minmax(0,1fr)] items-start gap-x-3 py-2">
      <dt className="min-w-0 truncate pt-1 text-caption text-muted-foreground">{label}</dt>
      <dd className="min-w-0">
        <ValueSurface>{children}</ValueSurface>
      </dd>
    </div>
  )
}

function filterEntries(
  kind: 'object' | 'array',
  processed: unknown,
  depth: number,
  excludeKeys: string[],
  excludeSubKeys: string[],
  excludeInvalids: boolean,
  hideEmptyComplex: boolean,
): RecordInspectorEntry[] {
  if (kind === 'array') {
    let list = processed as unknown[]
    if (excludeInvalids) list = list.filter((item) => item !== null && item !== undefined)
    return list.map((item, index) => [String(index + 1), item])
  }

  if (!isPlainRecord(processed)) return []

  return Object.entries(processed).filter(([key, value]) => {
    if (depth === 0 && excludeKeys.includes(key)) return false
    if (excludeSubKeys.includes(key)) return false
    if (excludeInvalids && (value === null || value === undefined)) return false
    const valueKind = detectInspectKind(value)
    if (
      hideEmptyComplex &&
      (valueKind === 'object' || valueKind === 'array') &&
      isEmptyComplex(value, excludeSubKeys, excludeInvalids)
    ) {
      return false
    }
    return true
  })
}

type EntryRenderCtx = {
  depth: number
  path: string[]
  excludeKeys: string[]
  excludeSubKeys: string[]
  excludeInvalids: boolean
  hideEmptyComplex: boolean
  maxDepth: number
  mapValues?: RecordInspectorMapValue[]
  badges?: ColumnBadgeConfig<unknown>
  lookups?: RecordInspectorLookup[]
  rootData: unknown
  showCopy: boolean
  longTextThreshold: number
}

function resolveScalarDisplay(
  key: string,
  value: unknown,
  ctx: EntryRenderCtx,
  mapping: RecordInspectorMapValue | undefined,
  lookup: RecordInspectorLookup | undefined,
): ReactNode {
  const mapped = mapping?.map ? mapping.map(value) : value

  if (lookup) {
    const name = lookup.resolve(value, {
      key,
      path: [...ctx.path, key],
      root: ctx.rootData,
    })
    if (typeof name === 'string' && name.length > 0) {
      const rawId = formatScalarLabel(value)
      return (
        <LookupValue
          name={name}
          rawId={rawId === '—' ? '' : rawId}
          showRawId={lookup.showRawId !== false}
          showCopy={ctx.showCopy}
        />
      )
    }
  }

  const fieldBadges = mapping?.badges ?? ctx.badges
  return <PrimitiveValue value={mapped} showCopy={ctx.showCopy} badges={fieldBadges} />
}

function renderEntryRow(
  key: string,
  value: unknown,
  ctx: EntryRenderCtx,
  opts?: { prose?: boolean },
): ReactNode {
  const childPath = [...ctx.path, key]
  const childMapping = resolveMapping(key, ctx.mapValues)
  const childLookup = resolveLookup(key, ctx.lookups)
  const label = fieldLabel(key, childMapping, childLookup)
  const rawValue = childMapping?.map ? childMapping.map(value) : value
  const valueKind = detectInspectKind(rawValue)
  const isComplex = valueKind === 'object' || valueKind === 'array'

  if (isComplex) {
    const nestedAllScalars =
      valueKind === 'array' &&
      Array.isArray(rawValue) &&
      rawValue.every((item) => {
        const itemKind = detectInspectKind(item)
        return itemKind !== 'object' && itemKind !== 'array'
      })

    if (nestedAllScalars) {
      return (
        <FieldRow key={childPath.join('.')} label={label}>
          <ScalarChips items={rawValue as unknown[]} showCopy={ctx.showCopy} />
        </FieldRow>
      )
    }

    return (
      <FieldRow key={childPath.join('.')} label={label} stacked>
        <NestedBranch
          label={label}
          summary={complexSummary(rawValue, valueKind)}
          defaultOpen={ctx.depth === 0}
        >
          <RecordInspectorNode
            data={rawValue}
            depth={ctx.depth + 1}
            path={childPath}
            rootColumns={1}
            excludeKeys={ctx.excludeKeys}
            excludeSubKeys={ctx.excludeSubKeys}
            excludeInvalids={ctx.excludeInvalids}
            hideEmptyComplex={ctx.hideEmptyComplex}
            maxDepth={ctx.maxDepth}
            mapValues={ctx.mapValues}
            badges={ctx.badges}
            lookups={ctx.lookups}
            rootData={ctx.rootData}
            showCopy={ctx.showCopy}
            longTextThreshold={ctx.longTextThreshold}
          />
        </NestedBranch>
      </FieldRow>
    )
  }

  const scalar = resolveScalarDisplay(key, value, ctx, childMapping, childLookup)

  if (opts?.prose) {
    return (
      <div key={childPath.join('.')} className="min-w-0 space-y-1.5 py-2">
        <p className="text-caption text-muted-foreground">{label}</p>
        <ValueSurface className="px-3 py-2.5">{scalar}</ValueSurface>
      </div>
    )
  }

  return (
    <FieldRow key={childPath.join('.')} label={label}>
      {scalar}
    </FieldRow>
  )
}

function EntriesList({
  entries,
  ctx,
  className,
  proseAll,
}: {
  entries: RecordInspectorEntry[]
  ctx: EntryRenderCtx
  className?: string
  proseAll?: boolean
}) {
  if (entries.length === 0) return null

  return (
    <dl className={cn('min-w-0 divide-y divide-border/40', className)}>
      {entries.map(([key, value]) => {
        const childMapping = resolveMapping(key, ctx.mapValues)
        const forWeight = childMapping?.map ? childMapping.map(value) : value
        const prose =
          proseAll ||
          classifyRecordInspectorEntry(forWeight, ctx.longTextThreshold) === 'heavy'
        return renderEntryRow(key, value, ctx, { prose })
      })}
    </dl>
  )
}

function RecordInspectorNode({
  data,
  className,
  depth,
  path,
  rootColumns = 1,
  excludeKeys = [],
  excludeSubKeys = [],
  excludeInvalids = false,
  hideEmptyComplex = true,
  maxDepth = 6,
  mapValues,
  badges,
  lookups,
  rootData,
  showCopy = true,
  longTextThreshold = DEFAULT_LONG_TEXT_THRESHOLD,
}: NodeProps) {
  const currentKey = path[path.length - 1]
  const mapping = useMemo(
    () => resolveMapping(currentKey, mapValues),
    [currentKey, mapValues],
  )

  const processed = useMemo(() => {
    if (mapping?.map) return mapping.map(data)
    return data
  }, [data, mapping])

  if (depth > maxDepth) {
    return <span className="text-caption text-muted-foreground">…</span>
  }

  const kind = detectInspectKind(processed)
  const resolvedRoot = rootData ?? data

  if (kind !== 'object' && kind !== 'array') {
    const lookup = resolveLookup(currentKey, lookups)
    if (lookup && currentKey) {
      const name = lookup.resolve(processed, {
        key: currentKey,
        path,
        root: resolvedRoot,
      })
      if (typeof name === 'string' && name.length > 0) {
        return (
          <div className={className}>
            <LookupValue
              name={name}
              rawId={(() => {
                const raw = formatScalarLabel(data)
                return raw === '—' ? '' : raw
              })()}
              showRawId={lookup.showRawId !== false}
              showCopy={showCopy}
            />
          </div>
        )
      }
    }

    return (
      <div className={className}>
        <PrimitiveValue
          value={processed}
          showCopy={showCopy}
          badges={mapping?.badges ?? badges}
        />
      </div>
    )
  }

  const entries = filterEntries(
    kind,
    processed,
    depth,
    excludeKeys,
    excludeSubKeys,
    excludeInvalids,
    hideEmptyComplex,
  )

  if (entries.length === 0) {
    return (
      <div className={className}>
        <EmptyValue />
      </div>
    )
  }

  const allScalars = entries.every(([, value]) => {
    const valueKind = detectInspectKind(value)
    return valueKind !== 'object' && valueKind !== 'array'
  })

  if (kind === 'array' && allScalars) {
    return (
      <div className={className}>
        <ScalarChips items={entries.map(([, value]) => value)} showCopy={showCopy} />
      </div>
    )
  }

  const ctx: EntryRenderCtx = {
    depth,
    path,
    excludeKeys,
    excludeSubKeys,
    excludeInvalids,
    hideEmptyComplex,
    maxDepth,
    mapValues,
    badges,
    lookups,
    rootData: resolvedRoot,
    showCopy,
    longTextThreshold,
  }

  if (depth === 0 && rootColumns === 2) {
    const [colA, colB] = splitEntriesInHalf(entries)
    return (
      <div
        className={cn(
          'grid min-w-0 grid-cols-1 gap-x-8 sm:grid-cols-2',
          className,
        )}
      >
        <EntriesList entries={colA} ctx={ctx} />
        <EntriesList entries={colB} ctx={ctx} />
      </div>
    )
  }

  return <EntriesList entries={entries} ctx={ctx} className={className} />
}

/**
 * Viewer dinâmico de registro (objeto/array/primitivos aninhados).
 * Conteúdo puro — sem fetch e sem overlay. Use em modal, sheet, página ou painel.
 * Padrão: uma coluna; texto longo com rótulo acima do valor.
 */
export function RecordInspector({
  data,
  className,
  excludeKeys,
  excludeSubKeys,
  excludeInvalids = false,
  hideEmptyComplex = true,
  maxDepth = 6,
  mapValues,
  badges,
  lookups,
  showCopy = true,
  columns = 1,
  columnThreshold = 8,
  longTextThreshold = DEFAULT_LONG_TEXT_THRESHOLD,
}: RecordInspectorProps) {
  const rootColumns = resolveRecordInspectorColumns(data, columns, {
    excludeKeys,
    excludeSubKeys,
    excludeInvalids,
    hideEmptyComplex,
    columnThreshold,
    longTextThreshold,
  })

  return (
    <RecordInspectorNode
      data={data}
      className={cn('w-full min-w-0 overflow-x-hidden', className)}
      depth={0}
      path={[]}
      rootColumns={rootColumns}
      excludeKeys={excludeKeys}
      excludeSubKeys={excludeSubKeys}
      excludeInvalids={excludeInvalids}
      hideEmptyComplex={hideEmptyComplex}
      maxDepth={maxDepth}
      mapValues={mapValues}
      badges={badges}
      lookups={lookups}
      rootData={data}
      showCopy={showCopy}
      longTextThreshold={longTextThreshold}
    />
  )
}
