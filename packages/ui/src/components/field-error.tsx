import type { HTMLAttributes } from 'react'

import { cn } from '../lib/cn'

export type FieldErrorProps = HTMLAttributes<HTMLParagraphElement>

/** Mensagem de erro de campo; use com `aria-describedby` no Input. */
export function FieldError({ className, ...props }: FieldErrorProps) {
  return (
    <p
      role="alert"
      className={cn('text-caption text-destructive', className)}
      {...props}
    />
  )
}
