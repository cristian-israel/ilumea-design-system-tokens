import { Badge } from '@cristian-israel/ilumea_ui'
import type { CSSProperties } from 'react'

import { formatCellValue } from './format-cell'
import type { ColumnBadgeConfig, ColumnBadgeItem, ColumnDataType } from './types'

export function resolveColumnBadge<T>(
  value: unknown,
  row: T,
  badges?: ColumnBadgeConfig<T>,
): ColumnBadgeItem | null {
  if (!badges) return null
  if (typeof badges === 'function') {
    return badges(value, row) ?? null
  }
  if (value == null || value === '') return null
  const key = String(value)
  return badges[key] ?? badges[key.toLowerCase()] ?? null
}

/** Formata célula respeitando `label` declarado em `ColumnConfig.badges` (busca, cópia e export). */
export function formatBadgeCellText<T>(
  value: unknown,
  type: ColumnDataType,
  row: T,
  badges?: ColumnBadgeConfig<T>,
): string {
  if (!badges) return formatCellValue(value, type)
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        const resolved = resolveColumnBadge(item, row, badges)
        return resolved?.label ?? formatCellValue(item, 'string')
      })
      .filter((entry) => entry !== '')
      .join(', ')
  }
  const resolved = resolveColumnBadge(value, row, badges)
  if (resolved?.label) return resolved.label
  return formatCellValue(value, type)
}

export function ColumnBadgeView({
  item,
  fallbackText,
}: {
  item: ColumnBadgeItem
  fallbackText: string
}) {
  const Icon = item.icon
  const text = item.label ?? fallbackText
  if (!text && !Icon) return null

  const customStyle: CSSProperties | undefined = item.color
    ? {
        backgroundColor: `color-mix(in srgb, ${item.color} 14%, transparent)`,
        borderColor: `color-mix(in srgb, ${item.color} 32%, transparent)`,
        color: item.color,
      }
    : undefined

  return (
    <Badge
      variant={item.color ? 'outline' : (item.variant ?? 'secondary')}
      className="gap-1"
      style={customStyle}
    >
      {Icon ? <Icon className="size-3 shrink-0" aria-hidden /> : null}
      {text ? <span className="truncate">{text}</span> : null}
    </Badge>
  )
}
