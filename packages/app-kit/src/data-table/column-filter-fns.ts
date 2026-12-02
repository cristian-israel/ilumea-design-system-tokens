import type { ColumnDataType, ColumnFilterValue } from './types'
import { formatCellValue } from './format-cell'

function asArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String)
  if (value == null || value === '') return []
  return [String(value)]
}

function cellDay(value: unknown): string | null {
  if (value == null || value === '') return null
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10)
  }
  const raw = String(value)
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(raw)
  return match?.[1] ?? null
}

function toNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value)
    return Number.isFinite(n) ? n : null
  }
  return null
}

function isEmptyFilter(filter: ColumnFilterValue): boolean {
  if (filter == null || filter === '') return true
  if (Array.isArray(filter)) return filter.length === 0
  if (typeof filter === 'object') {
    if ('mode' in filter) {
      if (filter.mode === 'exact') return !filter.date
      return !filter.from && !filter.to
    }
    if ('min' in filter || 'max' in filter) {
      return filter.min == null && filter.max == null
    }
  }
  return false
}

export function createColumnFilterFn(type: ColumnDataType) {
  return (row: { getValue: (id: string) => unknown }, columnId: string, filterValue: ColumnFilterValue) => {
    if (isEmptyFilter(filterValue)) return true
    const cell = row.getValue(columnId)

    switch (type) {
      case 'select': {
        // Sempre multiselect: célula escalar em qualquer valor selecionado (OR).
        if (Array.isArray(filterValue)) {
          if (filterValue.length === 0) return true
          return filterValue.map(String).includes(String(cell ?? ''))
        }
        if (typeof filterValue === 'string') return String(cell ?? '') === filterValue
        return true
      }
      case 'string':
      case 'record': {
        // string[] = multiselect (match exato OR); string = contém.
        if (Array.isArray(filterValue)) {
          if (filterValue.length === 0) return true
          const text = formatCellValue(cell, type)
          return filterValue.map(String).some((item) => text === item)
        }
        if (typeof filterValue === 'string') {
          return formatCellValue(cell, type).toLowerCase().includes(filterValue.toLowerCase())
        }
        return true
      }
      case 'boolean': {
        if (typeof filterValue !== 'boolean') return true
        return Boolean(cell) === filterValue
      }
      case 'number':
      case 'currency': {
        const n = toNumber(cell)
        if (n == null) return false
        if (typeof filterValue === 'number') return n === filterValue
        if (typeof filterValue === 'object' && filterValue && ('min' in filterValue || 'max' in filterValue)) {
          if (filterValue.min != null && n < filterValue.min) return false
          if (filterValue.max != null && n > filterValue.max) return false
          return true
        }
        return true
      }
      case 'multiSelect':
      case 'arrayString':
      case 'arrayNumber': {
        if (!Array.isArray(filterValue) || filterValue.length === 0) return true
        const values = asArray(cell)
        return filterValue.some((item) => values.includes(String(item)))
      }
      case 'date':
      case 'dateTime':
      case 'dateTimeSecond': {
        const day = cellDay(cell)
        if (!day) return false
        if (typeof filterValue === 'object' && filterValue && 'mode' in filterValue) {
          if (filterValue.mode === 'exact') {
            return !filterValue.date || day === filterValue.date
          }
          if (filterValue.from && day < filterValue.from) return false
          if (filterValue.to && day > filterValue.to) return false
          return true
        }
        if (typeof filterValue === 'string') return day === filterValue.slice(0, 10)
        return true
      }
      case 'action':
        return true
      default:
        return formatCellValue(cell, type)
          .toLowerCase()
          .includes(String(filterValue ?? '').toLowerCase())
    }
  }
}
