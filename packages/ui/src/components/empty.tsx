import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'

import { cn } from '../lib/cn'

export type EmptyProps = HTMLAttributes<HTMLDivElement>
export type EmptyHeaderProps = HTMLAttributes<HTMLDivElement>
export type EmptyTitleProps = HTMLAttributes<HTMLHeadingElement>
export type EmptyDescriptionProps = HTMLAttributes<HTMLParagraphElement>
export type EmptyContentProps = HTMLAttributes<HTMLDivElement>

export function Empty({ className, ...props }: EmptyProps) {
  return (
    <div
      data-slot="empty"
      className={cn(
        'flex min-w-0 flex-1 flex-col items-center justify-center gap-5 rounded-lg p-6 text-center text-balance md:p-8',
        className,
      )}
      {...props}
    />
  )
}

export function EmptyHeader({ className, ...props }: EmptyHeaderProps) {
  return (
    <div
      data-slot="empty-header"
      className={cn('flex max-w-md flex-col items-center gap-1.5 text-center', className)}
      {...props}
    />
  )
}

export const emptyMediaVariants = cva(
  'mb-1.5 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-transparent text-muted-foreground',
        icon: "size-11 rounded-lg border border-border bg-surface-inset text-muted-foreground [&_svg:not([class*='size-'])]:size-5",
        warning:
          "size-11 rounded-lg border border-warning/25 bg-warning-subtle text-warning-subtle-foreground [&_svg:not([class*='size-'])]:size-5",
        destructive:
          "size-11 rounded-lg border border-destructive/25 bg-destructive-subtle text-destructive-subtle-foreground [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export type EmptyMediaProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof emptyMediaVariants>

export function EmptyMedia({ className, variant = 'default', ...props }: EmptyMediaProps) {
  return (
    <div
      data-slot="empty-media"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant }), className)}
      {...props}
    />
  )
}

export function EmptyTitle({ className, ...props }: EmptyTitleProps) {
  return (
    <h3
      data-slot="empty-title"
      className={cn('font-heading text-title font-medium text-foreground', className)}
      {...props}
    />
  )
}

export function EmptyDescription({ className, ...props }: EmptyDescriptionProps) {
  return (
    <p
      data-slot="empty-description"
      className={cn(
        'text-body text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
        className,
      )}
      {...props}
    />
  )
}

export function EmptyContent({ className, ...props }: EmptyContentProps) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        'flex w-full max-w-md min-w-0 flex-col items-center gap-3 text-body',
        className,
      )}
      {...props}
    />
  )
}

