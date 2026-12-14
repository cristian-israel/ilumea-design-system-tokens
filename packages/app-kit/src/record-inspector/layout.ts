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
 * Classifica um valor da raiz por peso visual (sem olhar a chave).
 * - `complex`: object ou array de objetos
 * - `heavy`: string / array de escalares com comprimento ≥ threshold
 * - `light`: demais primitivos e arrays de escalares curtos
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

  // string / url / email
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
 * Em `auto`: 2 se campos ≥ threshold **ou** (há heavy + light).
 * Só layout de conteúdo — o host decide largura de modal/sheet/página.
 */
export function resolveRecordInspectorColumns(
  data: unknown,
  columns: RecordInspectorColumns = 'auto',
  options?: RecordInspectorLayoutOptions & { columnThreshold?: number },
): 1 | 2 {
  if (columns === 1 || columns === 2) return columns

  const threshold = options?.columnThreshold ?? DEFAULT_COLUMN_THRESHOLD
  const longTextThreshold = options?.longTextThreshold ?? DEFAULT_LONG_TEXT_THRESHOLD
  const entries = filterRootEntries(data, options)
  if (entries.length >= threshold) return 2

  const { lights, heavies } = partitionRecordInspectorEntries(entries, longTextThreshold)
  if (heavies.length >= 1 && lights.length >= 1) return 2

  return 1
}

/**
 * Sugestão opcional de `size` do overlay Ilumea quando o host for modal.
 * RecordInspector em si não abre overlay.
 */
export function suggestRecordInspectorOverlaySize(columns: 1 | 2): 'md' | 'xl' {
  return columns === 2 ? 'xl' : 'md'
}

/** Divide lista ao meio (para pack só-lights em 2 colunas). */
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
