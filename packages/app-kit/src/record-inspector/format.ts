import { isPlainRecord } from '../data-table/format-cell'

export type InspectValueKind =
  | 'null'
  | 'boolean'
  | 'number'
  | 'string'
  | 'date'
  | 'url'
  | 'email'
  | 'array'
  | 'object'

export function isUrl(value: unknown): boolean {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function isEmail(value: unknown): boolean {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function looksLikeDateString(value: string): boolean {
  if (value.length < 5) return false
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) ||
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value) ||
    /^\d{2}\/\d{2}\/\d{4}$/.test(value)
  )
}

export function formatInspectDate(value: unknown): string | null {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null
    return value.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (typeof value === 'number') {
    if (value < 1_000_000_000) return null
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return null
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (typeof value !== 'string' || !looksLikeDateString(value)) return null

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  if (/^\d{4}-\d{2}-\d{2}$/.test(value) || /^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    return date.toLocaleDateString('pt-BR')
  }

  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function detectInspectKind(value: unknown): InspectValueKind {
  if (value === null || value === undefined) return 'null'
  if (Array.isArray(value)) return 'array'
  if (value instanceof Date) return 'date'
  if (isPlainRecord(value)) return 'object'
  if (typeof value === 'boolean') return 'boolean'
  if (typeof value === 'number') return 'number'
  if (isUrl(value)) return 'url'
  if (isEmail(value)) return 'email'
  if (formatInspectDate(value)) return 'date'
  return 'string'
}

export function humanizeKey(key: string): string {
  const spaced = key.replace(/[_-]+/g, ' ').trim()
  if (!spaced) return key
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

/** Normaliza chave para match case/separador-insensitive (`Created_At` → `createdat`). */
export function normalizeInspectKey(key: string): string {
  return key
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_-\s]+/g, '')
}

/** Rótulos meta de auditoria (não são domínio de produto). */
const AUDIT_KEY_LABELS: Record<string, string> = {
  createdat: 'Criado em',
  updatedat: 'Alterado em',
  updateat: 'Alterado em',
}

/**
 * Rótulo padrão da chave: auditoria conhecida → humanize.
 * Ordem completa no inspector: mapValues.label → isto → humanizeKey.
 */
export function defaultInspectKeyLabel(key: string): string {
  const normalized = normalizeInspectKey(key)
  return AUDIT_KEY_LABELS[normalized] ?? humanizeKey(key)
}

export function isEmptyComplex(
  value: unknown,
  excludeSubKeys: string[],
  excludeInvalids: boolean,
): boolean {
  const kind = detectInspectKind(value)

  if (kind === 'array') {
    let list = value as unknown[]
    if (excludeInvalids) list = list.filter((item) => item !== null && item !== undefined)
    if (list.length === 0) return true
    return list.every((item) => {
      const itemKind = detectInspectKind(item)
      if (itemKind === 'object' || itemKind === 'array') {
        return isEmptyComplex(item, excludeSubKeys, excludeInvalids)
      }
      return false
    })
  }

  if (kind === 'object') {
    const record = value as Record<string, unknown>
    const keys = Object.keys(record).filter((key) => !excludeSubKeys.includes(key))
    if (keys.length === 0) return true
    return keys.every((key) => {
      const nested = record[key]
      if (excludeInvalids && (nested === null || nested === undefined)) return true
      const nestedKind = detectInspectKind(nested)
      if (nestedKind === 'object' || nestedKind === 'array') {
        return isEmptyComplex(nested, excludeSubKeys, excludeInvalids)
      }
      return false
    })
  }

  return false
}

export { isPlainRecord }
