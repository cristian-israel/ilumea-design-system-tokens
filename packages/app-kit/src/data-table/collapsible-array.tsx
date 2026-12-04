import { Badge, HoverCard, HoverCardContent, HoverCardTrigger } from '@cristian-israel/ilumea_ui'
import { useMemo } from 'react'

/** Limite de caracteres do preview na célula (item que estouraria fica de fora). */
const limitChars = 25

function previewItems(items: unknown[]): {
  visible: unknown[]
  remaining: number
  singleTruncated: string | null
} {
  if (items.length === 0) {
    return { visible: [], remaining: 0, singleTruncated: null }
  }

  const first = String(items[0])
  if (first.length > limitChars) {
    return {
      visible: [first.slice(0, limitChars) + '…'],
      remaining: Math.max(0, items.length - 1),
      singleTruncated: first,
    }
  }

  const visible: unknown[] = []
  let totalChars = 0
  for (const item of items) {
    const length = String(item).length
    if (totalChars + length > limitChars) break
    visible.push(item)
    totalChars += length
  }

  // Sempre mostra ao menos o primeiro se couber parcial — já tratado acima.
  // Se nada entrou (não deve acontecer com first ≤ limit), fallback ao primeiro truncado.
  if (visible.length === 0) {
    return {
      visible: [first.slice(0, limitChars) + '…'],
      remaining: Math.max(0, items.length - 1),
      singleTruncated: first,
    }
  }

  return {
    visible,
    remaining: items.length - visible.length,
    singleTruncated: null,
  }
}

function BadgeList({ values }: { values: unknown[] }) {
  return (
    <div className="flex max-w-sm flex-wrap gap-1">
      {values.map((value, index) => (
        <Badge key={`${String(value)}-${index}`} variant="secondary">
          {String(value)}
        </Badge>
      ))}
    </div>
  )
}

export function CollapsibleArray({ values }: { values: unknown[] }) {
  const items = Array.isArray(values) ? values : []
  const { visible, remaining, singleTruncated } = useMemo(() => previewItems(items), [items])

  if (items.length === 0) {
    return <span className="text-muted-foreground">-</span>
  }

  const needsHover = remaining > 0 || singleTruncated != null

  const preview = (
    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1">
      {visible.map((value, index) => (
        <Badge key={`${String(value)}-${index}`} variant="secondary">
          {String(value)}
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
        <BadgeList values={items} />
      </HoverCardContent>
    </HoverCard>
  )
}
