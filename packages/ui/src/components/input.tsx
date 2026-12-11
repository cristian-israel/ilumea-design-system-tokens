import type { ComponentProps, KeyboardEvent } from 'react'

import { cn } from '../lib/cn'

export type InputProps = ComponentProps<'input'>

const NUMERIC_ALLOWED_KEYS = new Set([
  'Backspace',
  'Delete',
  'Tab',
  'Escape',
  'Enter',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  '.',
  ',',
  '-',
])

export function Input({ className, type, onKeyDown, ...props }: InputProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (type === 'number' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const key = event.key
      if (key.length === 1 && !/^\d$/.test(key) && !NUMERIC_ALLOWED_KEYS.has(key)) {
        event.preventDefault()
        return
      }
    }
    onKeyDown?.(event)
  }

  return (
    <input
      type={type}
      onKeyDown={handleKeyDown}
      className={cn(
        'h-control-md w-full rounded-md border border-input bg-control-surface px-3 text-body text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/30',
        className,
      )}
      {...props}
    />
  )
}
