import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

export type BubbleGroupProps = ComponentProps<'div'>

export function BubbleGroup({ className, ...props }: BubbleGroupProps) {
  return (
    <div
      data-slot="bubble-group"
      className={cn('flex min-w-0 flex-col gap-2', className)}
      {...props}
    />
  )
}

export const bubbleVariants = cva(
  'group/bubble relative flex w-fit max-w-[85%] min-w-0 flex-col gap-1 group-data-[align=end]/message:self-end data-[align=end]:self-end data-[variant=ghost]:max-w-full',
  {
    variants: {
      variant: {
        default:
          '*:data-[slot=bubble-content]:bg-primary *:data-[slot=bubble-content]:text-primary-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-primary/90',
        soft:
          '*:data-[slot=bubble-content]:border-primary/25 dark:*:data-[slot=bubble-content]:border-primary/20 *:data-[slot=bubble-content]:bg-primary/28 dark:*:data-[slot=bubble-content]:bg-primary/25 *:data-[slot=bubble-content]:text-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-primary/35 dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-primary/30',
        secondary:
          '*:data-[slot=bubble-content]:bg-secondary *:data-[slot=bubble-content]:text-secondary-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-secondary/80',
        muted:
          '*:data-[slot=bubble-content]:bg-muted *:data-[slot=bubble-content]:text-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-accent',
        inset:
          '*:data-[slot=bubble-content]:border-border *:data-[slot=bubble-content]:bg-surface-inset *:data-[slot=bubble-content]:text-foreground',
        outline:
          '*:data-[slot=bubble-content]:border-border *:data-[slot=bubble-content]:bg-card *:data-[slot=bubble-content]:text-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted',
        ghost:
          'border-none *:data-[slot=bubble-content]:rounded-none *:data-[slot=bubble-content]:bg-transparent *:data-[slot=bubble-content]:p-0 [&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted/60',
        destructive:
          '*:data-[slot=bubble-content]:bg-destructive-subtle *:data-[slot=bubble-content]:text-destructive',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

const bubbleTailColorMap = {
  default: 'text-primary',
  soft: 'text-primary/28 dark:text-primary/25',
  secondary: 'text-secondary',
  muted: 'text-muted',
  inset: 'text-surface-inset',
  outline: 'text-card',
  ghost: 'text-transparent',
  destructive: 'text-destructive-subtle',
} as const

export type BubbleProps = ComponentProps<'div'> &
  VariantProps<typeof bubbleVariants> & {
    align?: 'start' | 'end'
    /** Exibe a cauda direcional no canto superior externo da primeira bolha de um bloco. */
    tail?: boolean
  }

export function Bubble({
  variant = 'default',
  align = 'start',
  tail = false,
  className,
  children,
  ...props
}: BubbleProps) {
  const showTail = tail && variant !== 'ghost'
  const tailColor = bubbleTailColorMap[variant ?? 'default']

  return (
    <div
      data-slot="bubble"
      data-variant={variant}
      data-align={align}
      data-tail={showTail ? 'true' : undefined}
      className={cn(bubbleVariants({ variant }), className)}
      {...props}
    >
      {showTail ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 8 10"
          className={cn(
            'pointer-events-none absolute top-0 h-2.5 w-2 fill-current',
            tailColor,
            align === 'end' ? '-right-2' : '-left-2 -scale-x-100',
          )}
        >
          <path d="M0 0h8L0 10V0z" />
        </svg>
      ) : null}
      {children}
    </div>
  )
}

export type BubbleContentProps = ComponentProps<'div'> & {
  asChild?: boolean
}

export function BubbleContent({
  asChild = false,
  className,
  ...props
}: BubbleContentProps) {
  const Comp = asChild ? Slot.Root : 'div'

  return (
    <Comp
      data-slot="bubble-content"
      className={cn(
        'w-fit max-w-full min-w-0 overflow-hidden rounded-xl border border-transparent px-3 py-2 text-body leading-relaxed wrap-break-word group-data-[align=end]/bubble:self-end group-data-[tail=true]/bubble:group-data-[align=end]/bubble:rounded-tr-none group-data-[tail=true]/bubble:group-data-[align=start]/bubble:rounded-tl-none [button]:text-left [button,a]:transition-colors [button,a]:outline-none [button,a]:focus-visible:border-ring [button,a]:focus-visible:ring-2 [button,a]:focus-visible:ring-ring/50',
        className,
      )}
      {...props}
    />
  )
}

const bubbleReactionsVariants = cva(
  'absolute z-10 flex w-fit shrink-0 items-center justify-center gap-1 rounded-full border border-border bg-card px-1.5 py-0.5 text-caption ring-2 ring-card has-[button]:p-0',
  {
    variants: {
      side: {
        top: 'top-0 -translate-y-3/4',
        bottom: 'bottom-0 translate-y-3/4',
      },
      align: {
        start: 'left-3',
        end: 'right-3',
      },
    },
    defaultVariants: {
      side: 'bottom',
      align: 'end',
    },
  },
)

export type BubbleTimestampProps = ComponentProps<'span'> & {
  /** Mantém o horário colado à direita na mesma linha final do conteúdo (estilo mensageria). */
  inline?: boolean
}

export function BubbleTimestamp({
  inline = false,
  className,
  ...props
}: BubbleTimestampProps) {
  return (
    <span
      data-slot="bubble-timestamp"
      className={cn(
        'text-caption tabular-nums opacity-70',
        inline
          ? 'float-right ml-2 mt-1 leading-none'
          : 'flex justify-end pt-0.5',
        className,
      )}
      {...props}
    />
  )
}

export type BubbleReactionsProps = ComponentProps<'div'> & {
  align?: 'start' | 'end'
  side?: 'top' | 'bottom'
}

export function BubbleReactions({
  side = 'bottom',
  align = 'end',
  className,
  ...props
}: BubbleReactionsProps) {
  return (
    <div
      data-slot="bubble-reactions"
      data-align={align}
      data-side={side}
      className={cn(bubbleReactionsVariants({ side, align }), className)}
      {...props}
    />
  )
}
