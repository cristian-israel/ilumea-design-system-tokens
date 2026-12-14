import { detectInspectKind, isEmptyComplex, isPlainRecord } from './format'
import type {
  RecordInspectorColumns,
  RecordInspectorEntryWeight,
  RecordInspectorLayoutOptions,
} from './types'

const DEFAULT_COLUMN_THRESHOLD = 8
export const DEFAULT_LONG_TEXT_THRESHOLD = 160

export type RecordInspectorEntry = [string, unknown]

export type RecordInspectorPartition = {
  lights: RecordInspectorEntry[]
  heavies: RecordInspectorEntry[]
  complexes: RecordInspectorEntry[]
}

function filterRootEntries(
  data: unknown,
  {
    excludeKeys = [],
    excludeSubKeys = [],
    excludeInvalids = false,
    hideEmptyComplex = true,
  }: RecordInspectorLayoutOptions = {},
): RecordInspectorEntry[] {
  const kind = detectInspectKind(data)
  if (kind === 'array' && Array.isArray(data)) {
    let list = data as unknown[]
    if (excludeInvalids) list = list.filter((item) => item !== null && item !== undefined)
    return list.map((item, index) => [String(index + 1), item])
  }

  if (!isPlainRecord(data)) return []

  return Object.entries(data).filter(([key, value]) => {
    if (excludeKeys.includes(key)) return false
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

function scalarTextLength(value: unknown): number {
  if (value == null) return 0
  if (typeof value === 'string') return value.length
  if (typeof value === 'number' || typeof value === 'boolean') return String(value).length
  if (value instanceof Date) return 20
  return String(value).length
}

function isScalarLike(value: unknown): boolean {
  const kind = detectInspectKind(value)
  return kind !== 'object' && kind !== 'array'
}

/**
 * Classifica um valor por peso visual (sem olhar a chave).
 * Usado só para prosa (rótulo acima) em texto longo — não para rearranjar colunas.
 */
export function classifyRecordInspectorEntry(
  value: unknown,
  longTextThreshold: number = DEFAULT_LONG_TEXT_THRESHOLD,
): RecordInspectorEntryWeight {
  const kind = detectInspectKind(value)

  if (kind === 'object') return 'complex'

  if (kind === 'array' && Array.isArray(value)) {
    if (value.length === 0) return 'light'
    const allScalars = value.every((item) => isScalarLike(item))
    if (!allScalars) return 'complex'
    const joined = value.map((item) => scalarTextLength(item)).reduce((a, b) => a + b, 0)
    return joined >= longTextThreshold ? 'heavy' : 'light'
  }

  if (kind === 'boolean' || kind === 'number' || kind === 'null' || kind === 'date') {
    return 'light'
  }

  return scalarTextLength(value) >= longTextThreshold ? 'heavy' : 'light'
}

export function partitionRecordInspectorEntries(
  entries: RecordInspectorEntry[],
  longTextThreshold: number = DEFAULT_LONG_TEXT_THRESHOLD,
): RecordInspectorPartition {
  const lights: RecordInspectorEntry[] = []
  const heavies: RecordInspectorEntry[] = []
  const complexes: RecordInspectorEntry[] = []

  for (const entry of entries) {
    const weight = classifyRecordInspectorEntry(entry[1], longTextThreshold)
    if (weight === 'heavy') heavies.push(entry)
    else if (weight === 'complex') complexes.push(entry)
    else lights.push(entry)
  }

  return { lights, heavies, complexes }
}

/** Contagem de campos no nível raiz após os mesmos filtros do inspector. */
export function countRecordInspectorRootFields(
  data: unknown,
  options?: RecordInspectorLayoutOptions,
): number {
  return filterRootEntries(data, options).length
}

/**
 * Resolve 1 ou 2 colunas.
 * `auto` → sempre `1` (lista única; sem pack por peso).
 * `2` só quando o host pede explicitamente.
 */
export function resolveRecordInspectorColumns(
  data: unknown,
  columns: RecordInspectorColumns = 1,
  _options?: RecordInspectorLayoutOptions & { columnThreshold?: number },
): 1 | 2 {
  void data
  void _options
  void DEFAULT_COLUMN_THRESHOLD
  if (columns === 2) return 2
  return 1
}

/**
 * Sugestão de `size` a partir de flags já calculadas.
 * Prefira `suggestRecordInspectorOverlaySizeFromData` no host.
 */
export function suggestRecordInspectorOverlaySize(
  columns: 1 | 2,
  options?: { hasHeavyText?: boolean; hasComplex?: boolean; fieldCount?: number; columnThreshold?: number },
): 'md' | 'lg' | 'xl' {
  if (columns === 2) return 'xl'
  const fieldThreshold = options?.columnThreshold ?? DEFAULT_COLUMN_THRESHOLD
  if (options?.hasHeavyText) return 'lg'
  if (options?.hasComplex) return 'lg'
  if ((options?.fieldCount ?? 0) >= fieldThreshold) return 'lg'
  return 'md'
}

/**
 * Sugestão dinâmica de `size` olhando só a forma do dado (sem nomes de chave):
 * - texto/array de escalares longo (`heavy`) → `lg`
 * - object / array de objetos (`complex`) → `lg`
 * - muitos campos na raiz (≥ `columnThreshold`) → `lg`
 * - senão → `md`
 */
export function suggestRecordInspectorOverlaySizeFromData(
  data: unknown,
  options?: RecordInspectorLayoutOptions & {
    columnThreshold?: number
    columns?: 1 | 2
  },
): 'md' | 'lg' | 'xl' {
  const columns = options?.columns ?? 1
  if (columns === 2) return 'xl'

  const entries = filterRootEntries(data, options)
  const textThreshold = options?.longTextThreshold ?? DEFAULT_LONG_TEXT_THRESHOLD
  let hasHeavyText = false
  let hasComplex = false
  for (const [, value] of entries) {
    const weight = classifyRecordInspectorEntry(value, textThreshold)
    if (weight === 'heavy') hasHeavyText = true
    if (weight === 'complex') hasComplex = true
  }

  return suggestRecordInspectorOverlaySize(1, {
    hasHeavyText,
    hasComplex,
    fieldCount: entries.length,
    columnThreshold: options?.columnThreshold,
  })
}

/** Divide lista ao meio (só para `columns={2}` explícito). */
export function splitEntriesInHalf<T>(items: T[]): [T[], T[]] {
  const mid = Math.ceil(items.length / 2)
  return [items.slice(0, mid), items.slice(mid)]
}

export function getRecordInspectorRootEntries(
  data: unknown,
  options?: RecordInspectorLayoutOptions,
): RecordInspectorEntry[] {
  return filterRootEntries(data, options)
}

export function recordHasHeavyText(
  data: unknown,
  options?: RecordInspectorLayoutOptions,
): boolean {
  const threshold = options?.longTextThreshold ?? DEFAULT_LONG_TEXT_THRESHOLD
  return getRecordInspectorRootEntries(data, options).some(([, value]) => {
    return classifyRecordInspectorEntry(value, threshold) === 'heavy'
  })
}
