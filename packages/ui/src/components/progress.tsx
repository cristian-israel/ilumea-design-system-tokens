import { Progress as ProgressPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

export type ProgressProps = ComponentProps<typeof ProgressPrimitive.Root> & {
  /** Sem `value` (ou `indeterminate`) anima de ponta a ponta. */
  indeterminate?: boolean
}

export function Progress({
  className,
  value,
  indeterminate = false,
  max = 100,
  ...props
}: ProgressProps) {
  const isIndeterminate = indeterminate || value == null

  return (
    <ProgressPrimitive.Root
      value={isIndeterminate ? undefined : value}
      max={max}
      className={cn('relative h-1.5 w-full overflow-hidden rounded-full bg-muted', className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          'h-full rounded-full bg-primary',
          isIndeterminate
            ? 'w-1/3 animate-[ilumea-progress-indeterminate_1.2s_var(--ease-out)_infinite]'
            : 'w-full transition-transform duration-[var(--duration-base)] ease-[var(--ease-out)]',
        )}
        style={
          isIndeterminate
            ? undefined
            : { transform: `translateX(-${100 - Math.min(100, Math.max(0, Number(value) || 0))}%)` }
        }
      />
    </ProgressPrimitive.Root>
  )
}
