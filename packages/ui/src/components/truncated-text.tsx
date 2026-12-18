import { useRef, useState } from 'react'

import { cn } from '../lib/cn'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'

export type TruncatedTextProps = {
  text: string
  className?: string
  side?: 'top' | 'right' | 'bottom' | 'left'
}

/**
 * Texto com `truncate` que exibe um `Tooltip` automaticamente apenas quando
 * o conteúdo excede a largura disponível (`scrollWidth > clientWidth`).
 */
export function TruncatedText({ text, className, side = 'top' }: TruncatedTextProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null)
  const [truncated, setTruncated] = useState(false)
  const [open, setOpen] = useState(false)

  const checkTruncated = () => {
    const el = spanRef.current
    const isTruncated = !!el && el.scrollWidth > el.clientWidth + 1
    setTruncated(isTruncated)
    return isTruncated
  }

  return (
    <Tooltip
      open={truncated && open}
      onOpenChange={(next) => {
        if (next) {
          if (checkTruncated()) setOpen(true)
        } else {
          setOpen(false)
        }
      }}
    >
      <TooltipTrigger asChild>
        <span ref={spanRef} onMouseEnter={checkTruncated} className={cn('truncate', className)}>
          {text}
        </span>
      </TooltipTrigger>
      {truncated ? (
        <TooltipContent side={side} className="max-w-xs break-words">
          {text}
        </TooltipContent>
      ) : null}
    </Tooltip>
  )
}
