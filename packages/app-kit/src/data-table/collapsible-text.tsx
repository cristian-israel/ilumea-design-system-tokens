import { useState } from 'react'

const textLimit = 50

export function CollapsibleText({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false)

  if (!text) {
    return <span className="text-muted-foreground">-</span>
  }

  if (text.length <= textLimit) {
    return <span className="max-w-full whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
      {text}
    </span>
  }

  return (
    <div className="flex max-w-full min-w-0 flex-col whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
      <span>{expanded ? text : `${text.slice(0, textLimit)}...`}</span>
      <div className="flex justify-end">
        <button
          type="button"
          className="text-caption text-primary-ink hover:underline"
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? 'ver menos' : 'ver mais'}
        </button>
      </div>
    </div>
  )
}
