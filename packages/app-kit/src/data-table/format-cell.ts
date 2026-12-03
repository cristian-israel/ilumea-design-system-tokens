import type { ColumnDataType } from './types'

function parseDate(value: unknown): Date | null {
  if (value == null || value === '') return null
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value
  if (typeof value === 'number') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }
  if (typeof value === 'string') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }
  return null
}

function formatDateValue(value: unknown, type: ColumnDataType): string {
  const date = parseDate(value)
  if (!date) return ''

  if (type === 'dateTime') {
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (type === 'dateTimeSecond') {
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  return date.toLocaleDateString('pt-BR')
}

function joinArray(value: unknown): string {
  if (!Array.isArray(value)) return value == null ? '' : String(value)
  return value.map((item) => String(item)).join(', ')
}

/** Texto padrão da célula quando não há `onRenderCell`. */
export function formatCellValue(value: unknown, type: ColumnDataType): string {
  if (value == null || value === '') return ''

  switch (type) {
    case 'boolean':
      return value ? 'Sim' : 'Não'

    case 'date':
    case 'dateTime':
    case 'dateTimeSecond':
      return formatDateValue(value, type)

    case 'currency':
      return typeof value === 'number' && Number.isFinite(value)
        ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
        : String(value)

    case 'number':
      return typeof value === 'number' && Number.isFinite(value)
        ? value.toLocaleString('pt-BR', { useGrouping: false })
        : String(value)

    case 'multiSelect':
    case 'arrayString':
    case 'arrayNumber':
      return joinArray(value)

    case 'record':
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        try {
          return JSON.stringify(value)
        } catch {
          return String(value)
        }
      }
      return String(value)

    case 'string':
    case 'select':
    case 'action':
    default:
      if (value instanceof Date) return value.toLocaleDateString('pt-BR')
      return String(value)
  }
}
