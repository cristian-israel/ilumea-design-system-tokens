import { Badge, HoverCard, HoverCardContent, HoverCardTrigger } from '@cristian-israel/ilumea_ui'
import { useMemo } from 'react'

import { formatRecordEntryValue } from './format-cell'

/** Limite aproximado de caracteres no preview da célula antes de recolher em +N. */
const limitChars = 32

type RecordEntry = {
  key: string
  value: string
  label: string
}

function toEntries(record: Record<string, unknown>): RecordEntry[] {
  return Object.entries(record).map(([key, raw]) => {
    const value = formatRecordEntryValue(raw)
    return { key, value, label: `${key}: ${value}` }
  })
}

function previewEntries(entries: RecordEntry[]): {
  visible: RecordEntry[]
  remaining: number
  singleTruncated: RecordEntry | null
} {
  if (entries.length === 0) {
    return { visible: [], remaining: 0, singleTruncated: null }
  }

  const first = entries[0]!
  if (first.label.length > limitChars) {
    return {
      visible: [
        {
          ...first,
          label: `${first.label.slice(0, limitChars)}…`,
        },
      ],
      remaining: Math.max(0, entries.length - 1),
      singleTruncated: first,
    }
  }

  const visible: RecordEntry[] = []
  let totalChars = 0
  for (const entry of entries) {
    if (visible.length > 0 && totalChars + entry.label.length > limitChars) break
    visible.push(entry)
    totalChars += entry.label.length
  }

  return {
    visible,
    remaining: entries.length - visible.length,
    singleTruncated: null,
  }
}

export function CollapsibleRecord({ value }: { value: Record<string, unknown> }) {
  const entries = useMemo(() => toEntries(value), [value])
  const { visible, remaining, singleTruncated } = useMemo(
    () => previewEntries(entries),
    [entries],
  )

  if (entries.length === 0) {
    return <span className="text-muted-foreground">-</span>
  }

  const needsHover = remaining > 0 || singleTruncated != null

  const preview = (
    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1">
      {visible.map((entry) => (
        <Badge key={entry.key} variant="secondary" className="tabular-nums">
          {entry.label}
        </Badge>
      ))}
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
        <dl className="grid gap-1 text-caption">
          {entries.map((entry) => (
            <div key={entry.key} className="flex items-baseline justify-between gap-3">
              <dt className="font-medium text-foreground">{entry.key}</dt>
              <dd className="tabular-nums text-muted-foreground">{entry.value}</dd>
            </div>
          ))}
        </dl>
      </HoverCardContent>
    </HoverCard>
  )
}
