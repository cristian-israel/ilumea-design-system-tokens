import { HoverCard, HoverCardContent, HoverCardTrigger } from '@cristian-israel/ilumea_ui'
import { useRef, useState } from 'react'

import { cn } from '../lib/cn'

type TruncatedHoverValueProps = {
  text: string
  className?: string
}

export function TruncatedHoverValue({ text, className }: TruncatedHoverValueProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [truncated, setTruncated] = useState(false)
  const [open, setOpen] = useState(false)

  const checkTruncation = () => {
    const node = ref.current
    if (!node || node.clientWidth <= 0) {
      if (truncated) setTruncated(false)
      return
    }
    const isTruncated = node.scrollWidth - node.clientWidth > 1
    if (isTruncated !== truncated) {
      setTruncated(isTruncated)
    }
    if (isTruncated) {
      setOpen(true)
    }
  }

  const span = (
    <span
      ref={ref}
      tabIndex={0}
      onMouseEnter={checkTruncation}
      onFocus={checkTruncation}
      className={cn(
        // max-w-0 + min-w-full: hack clássico pra ellipsis dentro de td com table-fixed
        'block min-w-full max-w-0 cursor-default truncate outline-none',
        className,
      )}
    >
      {text}
    </span>
  )

  if (!truncated) return span

  return (
    <HoverCard open={open} onOpenChange={setOpen}>
      <HoverCardTrigger asChild>{span}</HoverCardTrigger>
      <HoverCardContent className="break-words whitespace-pre-wrap">{text}</HoverCardContent>
    </HoverCard>
  )
}
