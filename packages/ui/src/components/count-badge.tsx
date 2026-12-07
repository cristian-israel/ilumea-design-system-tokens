import type { BadgeProps } from './badge'
import { Badge } from './badge'
import { cn } from '../lib/cn'

export type CountBadgeProps = {
  /** Contagem numérica. `<= 0` some se não houver `label`. */
  count?: number
  /** Texto livre (ex.: badge de nav). String vazia some. */
  label?: string
  /** Variante do `Badge`. Padrão: `default` (primary). */
  variant?: BadgeProps['variant']
  /** Acima disso mostra `{max}+`. Padrão: `99`. */
  max?: number
  className?: string
}

export function CountBadge({
  count,
  label,
  variant = 'default',
  max = 99,
  className,
}: CountBadgeProps) {
  let text: string | null = null
  if (label != null && label !== '') {
    text = label
  } else if (count != null && count > 0) {
    text = count > max ? `${max}+` : String(count)
  }
  if (!text) return null

  return (
    <Badge
      variant={variant}
      className={cn(
        'absolute -top-1 -right-1 h-4 min-w-4 justify-center px-1',
        className,
      )}
    >
      {text}
    </Badge>
  )
}
