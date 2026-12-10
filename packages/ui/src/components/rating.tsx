import { Star } from 'lucide-react'
import { useState } from 'react'

import { cn } from '../lib/cn'
import { iconClassName } from '../lib/icon'

export type RatingProps = {
  id?: string
  value?: number
  onChange?: (value: number) => void
  max?: number
  readOnly?: boolean
  disabled?: boolean
  allowClear?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
  ariaLabel?: string
}

const sizeClasses: Record<NonNullable<RatingProps['size']>, string> = {
  sm: iconClassName.sm,
  md: iconClassName.md,
  lg: iconClassName.lg,
}

export function Rating({
  id,
  value = 0,
  onChange,
  max = 5,
  readOnly = false,
  disabled = false,
  allowClear = true,
  size = 'md',
  className,
  ariaLabel = 'Avaliação',
}: RatingProps) {
  const [hovered, setHovered] = useState<number | null>(null)
  const interactive = !readOnly && !disabled
  const displayValue = hovered ?? value

  return (
    <div
      id={id}
      role={interactive ? 'radiogroup' : 'img'}
      aria-label={`${ariaLabel}: ${value} de ${max}`}
      className={cn(
        'inline-flex items-center gap-1',
        disabled && 'opacity-50',
        className,
      )}
      onMouseLeave={() => setHovered(null)}
    >
      {Array.from({ length: max }, (_, index) => {
        const score = index + 1
        const active = score <= displayValue
        if (!interactive) {
          return (
            <Star
              key={score}
              className={cn(
                sizeClasses[size],
                active ? 'fill-warning text-warning' : 'text-muted-foreground/40',
              )}
              aria-hidden
            />
          )
        }
        return (
          <button
            key={score}
            type="button"
            role="radio"
            aria-checked={value === score}
            aria-label={`${score} de ${max}`}
            disabled={disabled}
            onMouseEnter={() => setHovered(score)}
            onClick={() => {
              if (allowClear && value === score) {
                onChange?.(0)
              } else {
                onChange?.(score)
              }
            }}
            className="rounded-sm p-0.5 outline-none transition-transform focus-visible:ring-2 focus-visible:ring-ring hover:scale-105 disabled:pointer-events-none"
          >
            <Star
              className={cn(
                sizeClasses[size],
                'transition-colors',
                active ? 'fill-warning text-warning' : 'text-muted-foreground/40',
              )}
              aria-hidden
            />
          </button>
        )
      })}
    </div>
  )
}
