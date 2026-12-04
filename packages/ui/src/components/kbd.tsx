import type { HTMLAttributes } from 'react'

import { cn } from '../lib/cn'

export type KbdProps = HTMLAttributes<HTMLElement>

/** Tecla tipográfica para atalhos e hints. */
export function Kbd({ className, ...props }: KbdProps) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-border bg-muted px-1.5 font-sans text-caption font-medium text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}
