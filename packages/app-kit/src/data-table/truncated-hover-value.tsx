import { HoverCard, HoverCardContent, HoverCardTrigger } from '@cristian-israel/ilumea_ui'
import { useLayoutEffect, useRef, useState } from 'react'

import { cn } from '../lib/cn'

type TruncatedHoverValueProps = {
  text: string
  className?: string
}

export function TruncatedHoverValue({ text, className }: TruncatedHoverValueProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [truncated, setTruncated] = useState(false)
  const [open, setOpen] = useState(false)

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return

    const measure = () => {
      // clientWidth 0 (célula ainda não layoutada) não conta como truncado
      if (node.clientWidth <= 0) {
        setTruncated(false)
        return
      }
      setTruncated(node.scrollWidth - node.clientWidth > 1)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    const parent = node.parentElement
    if (parent) observer.observe(parent)
    return () => observer.disconnect()
  }, [text])

  return (
    <HoverCard
      open={truncated ? open : false}
      onOpenChange={(next) => {
        if (truncated) setOpen(next)
      }}
    >
      <HoverCardTrigger asChild>
        <span
          ref={ref}
          tabIndex={0}
          className={cn(
            // max-w-0 + min-w-full: hack clássico pra ellipsis dentro de td com table-fixed
            'block min-w-full max-w-0 cursor-default truncate outline-none',
            className,
          )}
        >
          {text}
        </span>
      </HoverCardTrigger>
      <HoverCardContent className="break-words whitespace-pre-wrap">{text}</HoverCardContent>
    </HoverCard>
  )
}
