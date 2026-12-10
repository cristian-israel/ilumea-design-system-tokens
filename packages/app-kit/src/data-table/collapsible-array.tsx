import { Badge, HoverCard, HoverCardContent, HoverCardTrigger } from '@cristian-israel/ilumea_ui'
import { useMemo } from 'react'

import { ColumnBadgeView, resolveColumnBadge } from './badge-cell'
import type { ColumnBadgeConfig } from './types'

/** Limite de caracteres do preview na célula (item que estouraria fica de fora). */
const limitChars = 25

function itemLabel<T>(item: unknown, row: T, badges?: ColumnBadgeConfig<T>): string {
  const resolved = resolveColumnBadge(item, row, badges)
  return resolved?.label ?? String(item)
}

function previewItems<T>(
  items: unknown[],
  row: T,
  badges?: ColumnBadgeConfig<T>,
): {
  visible: { raw: unknown; text: string }[]
  remaining: number
  singleTruncated: string | null
} {
  if (items.length === 0) {
    return { visible: [], remaining: 0, singleTruncated: null }
  }

  const firstText = itemLabel(items[0], row, badges)
  if (firstText.length > limitChars) {
    return {
      visible: [{ raw: items[0], text: firstText.slice(0, limitChars) + '…' }],
      remaining: Math.max(0, items.length - 1),
      singleTruncated: firstText,
    }
  }

  const visible: { raw: unknown; text: string }[] = []
  let totalChars = 0
  for (const item of items) {
    const text = itemLabel(item, row, badges)
    if (totalChars + text.length > limitChars) break
    visible.push({ raw: item, text })
    totalChars += text.length
  }

  if (visible.length === 0) {
    return {
      visible: [{ raw: items[0], text: firstText.slice(0, limitChars) + '…' }],
      remaining: Math.max(0, items.length - 1),
      singleTruncated: firstText,
    }
  }

  return {
    visible,
    remaining: items.length - visible.length,
    singleTruncated: null,
  }
}

function renderArrayBadge<T>(
  raw: unknown,
  displayText: string,
  index: number,
  row: T,
  badges?: ColumnBadgeConfig<T>,
) {
  const resolved = resolveColumnBadge(raw, row, badges)
  if (resolved) {
    return (
      <ColumnBadgeView
        key={`${String(raw)}-${index}`}
        item={{ ...resolved, label: displayText }}
        fallbackText={displayText}
      />
    )
  }
  return (
    <Badge key={`${String(raw)}-${index}`} variant="secondary">
      {displayText}
    </Badge>
  )
}

function BadgeList<T>({
  values,
  row,
  badges,
}: {
  values: unknown[]
  row: T
  badges?: ColumnBadgeConfig<T>
}) {
  return (
    <div className="flex max-w-sm flex-wrap gap-1">
      {values.map((value, index) =>
        renderArrayBadge(value, itemLabel(value, row, badges), index, row, badges),
      )}
    </div>
  )
}

export function CollapsibleArray<T = unknown>({
  values,
  row,
  badges,
}: {
  values: unknown[]
  row?: T
  badges?: ColumnBadgeConfig<T>
}) {
  const items = Array.isArray(values) ? values : []
  const { visible, remaining, singleTruncated } = useMemo(
    () => previewItems(items, row as T, badges),
    [items, row, badges],
  )

  if (items.length === 0) {
    return <span className="text-muted-foreground">-</span>
  }

  const needsHover = remaining > 0 || singleTruncated != null

  const preview = (
    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1">
      {visible.map(({ raw, text }, index) =>
        renderArrayBadge(raw, text, index, row as T, badges),
      )}
      {remaining > 0 ? <Badge variant="outline">+{remaining}</Badge> : null}
    </div>
  )

  if (!needsHover) return preview

  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <div tabIndex={0} className="min-w-0 max-w-full cursor-default outline-none">
          {preview}
        </div>
      </HoverCardTrigger>
      <HoverCardContent className="w-auto max-w-sm">
        <BadgeList values={items} row={row as T} badges={badges} />
      </HoverCardContent>
    </HoverCard>
  )
}
