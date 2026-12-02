import { Badge } from '@ilumea/ui'
import { useMemo, useState } from 'react'

const limitCount = 5
const limitChars = 50

export function CollapsibleArray({ values }: { values: unknown[] }) {
  const [expanded, setExpanded] = useState(false)
  const items = Array.isArray(values) ? values : []

  const limitedValues = useMemo(() => {
    let totalChars = 0
    const result: unknown[] = []
    for (let index = 0; index < items.length; index++) {
      const nextTotal = totalChars + String(items[index]).length
      if (index >= limitCount || nextTotal > limitChars) break
      result.push(items[index])
      totalChars = nextTotal
    }
    return result
  }, [items])

  const isLimited = items.length > limitedValues.length

  if (items.length === 0) {
    return <span className="text-muted-foreground">-</span>
  }

  const visible = expanded ? items : limitedValues

  return (
    <div className="flex min-w-0 items-start justify-between gap-2">
      <div className="flex min-w-0 flex-wrap gap-1">
        {visible.map((value, index) => (
          <Badge key={`${String(value)}-${index}`} variant="secondary">
            {String(value)}
          </Badge>
        ))}
        {!expanded && isLimited ? (
          <span className="text-muted-foreground">...</span>
        ) : null}
      </div>
      {isLimited ? (
        <button
          type="button"
          className="shrink-0 text-caption text-primary-ink hover:underline"
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? 'ver menos' : 'ver mais'}
        </button>
      ) : null}
    </div>
  )
}
