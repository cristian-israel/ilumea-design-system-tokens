import type { ComponentType, HTMLAttributes, SVGProps } from 'react'

import { cn } from '../lib/cn'
import { iconClassName } from '../lib/icon'
import { Badge } from './badge'
import { ToggleGroup, ToggleGroupItem } from './toggle-group'

const alignClasses = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
} as const

export type FloatingBarProps = Omit<HTMLAttributes<HTMLDivElement>, 'role'> & {
  /** Rótulo acessível obrigatório para a barra flutuante. */
  'aria-label': string
  /** Mantém a barra ancorada no rodapé do container rolável sem cobrir o fim da página. */
  sticky?: boolean
  /** Sobrepõe a barra no rodapé da mesa de operação (`relative` pai) sem ocupar espaço de layout. */
  overlay?: boolean
  /** Alinhamento horizontal dentro da área de conteúdo. */
  align?: keyof typeof alignClasses
}

/**
 * Container flutuante genérico posicionado relativo à área de conteúdo (`sticky` ou `overlay`),
 * sem depender do shell/sidebar. Aceita abas, status, segmented controls e botões.
 */
export function FloatingBar({
  children,
  className,
  'aria-label': ariaLabel,
  sticky = true,
  overlay = false,
  align = 'center',
  ...props
}: FloatingBarProps) {
  return (
    <div
      className={cn(
        'flex w-full',
        alignClasses[align],
        overlay
          ? 'pointer-events-none absolute inset-x-0 bottom-2 z-30 px-4'
          : sticky && 'pointer-events-none sticky bottom-4 z-30 mt-auto px-2 pt-4',
      )}
    >
      <div
        role="toolbar"
        aria-label={ariaLabel}
        className={cn(
          'pointer-events-auto inline-flex max-w-full items-center gap-1.5 overflow-x-auto rounded-lg border border-border bg-card p-1 text-card-foreground shadow-md',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </div>
  )
}

export type FloatingSegmentedOption<T extends string = string> = {
  value: T
  label: string
  icon?: ComponentType<SVGProps<SVGSVGElement>>
  badge?: string | number
  disabled?: boolean
}

export type FloatingSegmentedControlProps<T extends string = string> = {
  options: readonly FloatingSegmentedOption<T>[]
  value: T
  onValueChange: (value: T) => void
  /** Rótulo acessível obrigatório para o grupo de opções. */
  'aria-label': string
  className?: string
}

/**
 * Controle segmentado controlado por `value`/`onValueChange`, pensado para compor
 * dentro da `FloatingBar` (reaproveita `ToggleGroup` e `Badge` do `@cristian-israel/ilumea_ui`).
 */
export function FloatingSegmentedControl<T extends string = string>({
  options,
  value,
  onValueChange,
  'aria-label': ariaLabel,
  className,
}: FloatingSegmentedControlProps<T>) {
  return (
    <ToggleGroup
      type="single"
      value={value}
      onValueChange={(next) => {
        if (next) onValueChange(next as T)
      }}
      aria-label={ariaLabel}
      className={cn(
        'inline-flex w-fit max-w-full shrink-0 items-center gap-0.5',
        className,
      )}
    >
      {options.map((option) => {
        const Icon = option.icon
        const active = option.value === value
        return (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            size="sm"
            disabled={option.disabled}
            className={cn(
              'h-control-xs w-auto flex-none shrink-0 whitespace-nowrap gap-1.5 rounded-sm px-2.5 text-caption font-medium text-muted-foreground first:rounded-sm last:rounded-sm',
              'hover:bg-transparent hover:text-foreground',
              'focus-visible:ring-2 focus-visible:ring-ring',
              'data-[state=on]:bg-muted data-[state=on]:text-foreground',
            )}
          >
            {Icon ? <Icon className={iconClassName.xs} aria-hidden /> : null}
            <span>{option.label}</span>
            {option.badge != null && option.badge !== '' ? (
              <Badge
                variant={active ? 'secondary' : 'outline'}
                className="h-4 px-1.5 text-caption leading-none"
              >
                {option.badge}
              </Badge>
            ) : null}
          </ToggleGroupItem>
        )
      })}
    </ToggleGroup>
  )
}
