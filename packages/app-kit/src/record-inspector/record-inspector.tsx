import {
  Badge,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  toast,
} from '@cristian-israel/ilumea_ui'
import { Check, ChevronRight, Copy } from 'lucide-react'
import {
  useCallback,
  useMemo,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react'

import { copyTextToClipboard } from '../lib/clipboard'
import { cn } from '../lib/cn'
import {
  detectInspectKind,
  formatInspectDate,
  humanizeKey,
  isEmptyComplex,
  isPlainRecord,
} from './format'
import {
  classifyRecordInspectorEntry,
  DEFAULT_LONG_TEXT_THRESHOLD,
  resolveRecordInspectorColumns,
  splitEntriesInHalf,
  type RecordInspectorEntry,
  type RecordInspectorPartition,
} from './layout'
import type { RecordInspectorMapValue, RecordInspectorProps } from './types'

type NodeProps = RecordInspectorProps & {
  depth: number
  path: string[]
  /** Colunas efetivas só na raiz (1 | 2). */
  rootColumns?: 1 | 2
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

function resolveMapping(
  key: string | undefined,
  mapValues: RecordInspectorMapValue[] | undefined,
): RecordInspectorMapValue | undefined {
  if (!key || !mapValues?.length) return undefined
  return mapValues.find((item) => item.key === key)
}

function EmptyValue() {
  return <span className="text-body text-muted-foreground">—</span>
}

function formatScalarLabel(value: unknown): string {
  const kind = detectInspectKind(value)
  if (kind === 'null') return '—'
  if (kind === 'boolean') return value ? 'Sim' : 'Não'
  if (kind === 'date') return formatInspectDate(value) ?? String(value)
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value.toLocaleString('pt-BR', { useGrouping: false })
  }
  if (value == null) return '—'
  return String(value)
}

function ValueShell({
  copyText,
  showCopy,
  children,
}: {
  copyText?: string
  showCopy: boolean
  children: ReactNode
}) {
  return (
    <div className="group/value flex min-w-0 items-start gap-1.5">
      <div className="min-w-0 flex-1">{children}</div>
      {showCopy && copyText ? <CopyValueButton value={copyText} /> : null}
    </div>
  )
}

function PrimitiveValue({
  value,
  showCopy,
}: {
  value: unknown
  showCopy: boolean
}) {
  const kind = detectInspectKind(value)

  if (kind === 'null') return <EmptyValue />

  if (kind === 'boolean') {
    const label = value ? 'Sim' : 'Não'
    return (
      <ValueShell copyText={label} showCopy={showCopy}>
        <Badge variant={value ? 'success' : 'secondary'}>{label}</Badge>
      </ValueShell>
    )
  }

  if (kind === 'url' && typeof value === 'string') {
    return (
      <ValueShell copyText={value} showCopy={showCopy}>
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          className="break-all text-body text-foreground/80 underline decoration-border underline-offset-2 hover:text-foreground hover:decoration-foreground"
        >
          {value}
        </a>
      </ValueShell>
    )
  }

  if (kind === 'email' && typeof value === 'string') {
    return (
      <ValueShell copyText={value} showCopy={showCopy}>
        <a
          href={`mailto:${value}`}
          className="break-all text-body text-foreground/80 underline decoration-border underline-offset-2 hover:text-foreground hover:decoration-foreground"
        >
          {value}
        </a>
      </ValueShell>
    )
  }

  const text = formatScalarLabel(value)
  if (text === '—') return <EmptyValue />

  return (
    <ValueShell copyText={text} showCopy={showCopy}>
      <span
        className={cn(
          'break-all text-body text-foreground/80 [overflow-wrap:anywhere]',
          kind === 'number' && 'tabular-nums',
        )}
      >
        {text}
      </span>
    </ValueShell>
  )
}

function ScalarChips({ items, showCopy }: { items: unknown[]; showCopy: boolean }) {
  if (items.length === 0) return <EmptyValue />

  const copyText = items.map((item) => formatScalarLabel(item)).join(', ')

  return (
    <ValueShell copyText={copyText} showCopy={showCopy}>
      <div className="flex min-w-0 flex-wrap gap-1">
        {items.map((item, index) => {
          const label = formatScalarLabel(item)
          return (
            <Badge key={`${index}-${label}`} variant="secondary" className="max-w-full truncate">
              {label}
            </Badge>
          )
        })}
      </div>
    </ValueShell>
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
      <dt className="min-w-0 truncate pt-0.5 text-caption text-muted-foreground">{label}</dt>
      <dd className="min-w-0 overflow-hidden">{children}</dd>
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
  showCopy: boolean
  longTextThreshold: number
}

function renderEntryRow(
  key: string,
  value: unknown,
  ctx: EntryRenderCtx,
): ReactNode {
  const childPath = [...ctx.path, key]
  const childMapping = resolveMapping(key, ctx.mapValues)
  const label = childMapping?.label ?? humanizeKey(key)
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
            showCopy={ctx.showCopy}
            longTextThreshold={ctx.longTextThreshold}
          />
        </NestedBranch>
      </FieldRow>
    )
  }

  return (
    <FieldRow key={childPath.join('.')} label={label}>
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
        showCopy={ctx.showCopy}
        longTextThreshold={ctx.longTextThreshold}
      />
    </FieldRow>
  )
}

function EntriesList({
  entries,
  ctx,
  className,
  scrollable,
}: {
  entries: RecordInspectorEntry[]
  ctx: EntryRenderCtx
  className?: string
  scrollable?: boolean
}) {
  if (entries.length === 0) return null

  return (
    <dl
      className={cn(
        'min-w-0 divide-y divide-border/40',
        scrollable && 'min-h-0 overflow-y-auto',
        className,
      )}
    >
      {entries.map(([key, value]) => renderEntryRow(key, value, ctx))}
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

  if (kind !== 'object' && kind !== 'array') {
    return (
      <div className={className}>
        <PrimitiveValue value={processed} showCopy={showCopy} />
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
    showCopy,
    longTextThreshold,
  }

  const multiColumn = depth === 0 && rootColumns === 2

  if (!multiColumn) {
    return (
      <EntriesList entries={entries} ctx={ctx} className={className} />
    )
  }

  // Classifica pelo valor após mapValues (sem gravar o map — render aplica de novo).
  const partition: RecordInspectorPartition = {
    lights: [],
    heavies: [],
    complexes: [],
  }
  for (const entry of entries) {
    const [key, value] = entry
    const childMapping = resolveMapping(key, mapValues)
    const forWeight = childMapping?.map ? childMapping.map(value) : value
    const weight = classifyRecordInspectorEntry(forWeight, longTextThreshold)
    if (weight === 'heavy') partition.heavies.push(entry)
    else if (weight === 'complex') partition.complexes.push(entry)
    else partition.lights.push(entry)
  }
  const { lights, heavies, complexes } = partition

  let colA: RecordInspectorEntry[] = []
  let colB: RecordInspectorEntry[] = []

  if (lights.length > 0 && heavies.length > 0) {
    colA = lights
    colB = heavies
  } else if (lights.length > 0) {
    ;[colA, colB] = splitEntriesInHalf(lights)
  } else if (heavies.length > 0) {
    // Só heavies: empilha numa coluna (sem pack vazio).
    return (
      <div className={cn('flex h-full min-h-0 w-full flex-col', className)}>
        <EntriesList entries={heavies} ctx={ctx} scrollable className="min-h-0 flex-1" />
        {complexes.length > 0 ? (
          <EntriesList entries={complexes} ctx={ctx} className="shrink-0" />
        ) : null}
      </div>
    )
  } else {
    // Só complexes — largura inteira, sem 2 colunas.
    return <EntriesList entries={complexes} ctx={ctx} className={className} />
  }

  return (
    <div className={cn('flex h-full min-h-0 w-full flex-col', className)}>
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-x-6 sm:grid-cols-2">
        <EntriesList entries={colA} ctx={ctx} scrollable />
        <EntriesList entries={colB} ctx={ctx} scrollable />
      </div>
      {complexes.length > 0 ? (
        <EntriesList entries={complexes} ctx={ctx} className="shrink-0 border-t border-border/40" />
      ) : null}
    </div>
  )
}

/**
 * Viewer dinâmico de registro (objeto/array/primitivos aninhados).
 * Conteúdo puro — sem fetch e sem overlay. Use em modal, sheet, página ou painel.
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
  showCopy = true,
  columns = 'auto',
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
      className={cn(
        'h-full min-h-0 w-full min-w-0 overflow-x-hidden',
        className,
      )}
      depth={0}
      path={[]}
      rootColumns={rootColumns}
      excludeKeys={excludeKeys}
      excludeSubKeys={excludeSubKeys}
      excludeInvalids={excludeInvalids}
      hideEmptyComplex={hideEmptyComplex}
      maxDepth={maxDepth}
      mapValues={mapValues}
      showCopy={showCopy}
      longTextThreshold={longTextThreshold}
    />
  )
}
