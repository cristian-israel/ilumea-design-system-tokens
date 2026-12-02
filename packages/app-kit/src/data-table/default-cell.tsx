import { CollapsibleArray } from './collapsible-array'
import { CollapsibleText } from './collapsible-text'
import { formatCellValue } from './format-cell'
import type { ColumnDataType } from './types'

const arrayTypes = new Set<ColumnDataType>(['arrayString', 'arrayNumber', 'multiSelect'])
const plainTypes = new Set<ColumnDataType>([
  'boolean',
  'number',
  'currency',
  'date',
  'dateTime',
  'dateTimeSecond',
])

export function DefaultCell({ value, type }: { value: unknown; type: ColumnDataType }) {
  if (arrayTypes.has(type) || Array.isArray(value)) {
    return <CollapsibleArray values={Array.isArray(value) ? value : []} />
  }

  const text = formatCellValue(value, type)
  if (!text) return <span className="text-muted-foreground">-</span>
  if (plainTypes.has(type)) return <span>{text}</span>
  return <CollapsibleText text={text} />
}
