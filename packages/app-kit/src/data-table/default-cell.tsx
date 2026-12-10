import { Badge } from '@cristian-israel/ilumea_ui'

import { CollapsibleArray } from './collapsible-array'
import { CollapsibleRecord } from './collapsible-record'
import { CollapsibleText } from './collapsible-text'
import { formatCellValue, isPlainRecord } from './format-cell'
import { TruncatedHoverValue } from './truncated-hover-value'
import type { ColumnDataType } from './types'

const arrayTypes = new Set<ColumnDataType>(['arrayString', 'arrayNumber', 'multiSelect'])
const plainTypes = new Set<ColumnDataType>([
  'number',
  'currency',
  'date',
  'dateTime',
  'dateTimeSecond',
])

function coerceBoolean(value: unknown): boolean | null {
  if (typeof value === 'boolean') return value
  if (value === 'true' || value === 1 || value === '1') return true
  if (value === 'false' || value === 0 || value === '0') return false
  return null
}

export function DefaultCell({ value, type }: { value: unknown; type: ColumnDataType }) {
  if (arrayTypes.has(type) || Array.isArray(value)) {
    return <CollapsibleArray values={Array.isArray(value) ? value : []} />
  }

  if (type === 'record' || isPlainRecord(value)) {
    if (!isPlainRecord(value)) {
      const text = formatCellValue(value, type)
      return text ? <CollapsibleText text={text} /> : <span className="text-muted-foreground">-</span>
    }
    return <CollapsibleRecord value={value} />
  }

  if (type === 'boolean') {
    const flag = coerceBoolean(value)
    if (flag == null) return <span className="text-muted-foreground">-</span>
    return <Badge variant={flag ? 'info' : 'destructive'}>{flag ? 'Sim' : 'Não'}</Badge>
  }

  const text = formatCellValue(value, type)
  if (!text) return <span className="text-muted-foreground">-</span>
  if (plainTypes.has(type)) {
    return <TruncatedHoverValue text={text} className="tabular-nums" />
  }
  return <CollapsibleText text={text} />
}
