import type { HTMLAttributes } from 'react'

import { cn } from '../lib/cn'

/** Mensagem de erro de campo; use com `aria-describedby` no Input. */
export function FieldError({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      role="alert"
      className={cn('text-caption text-destructive', className)}
      {...props}
    />
  )
}
