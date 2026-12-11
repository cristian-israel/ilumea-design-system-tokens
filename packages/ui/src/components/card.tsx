import type { HTMLAttributes } from 'react'

import { cn } from '../lib/cn'

export type CardProps = HTMLAttributes<HTMLDivElement>
export type CardHeaderProps = HTMLAttributes<HTMLDivElement>
export type CardTitleProps = HTMLAttributes<HTMLHeadingElement>
export type CardDescriptionProps = HTMLAttributes<HTMLParagraphElement>
export type CardContentProps = HTMLAttributes<HTMLDivElement>

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      data-surface="card"
      className={cn('rounded-lg border border-border bg-card text-card-foreground shadow-sm', className)}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: CardHeaderProps) {
  return <div className={cn('flex flex-col gap-1 p-4', className)} {...props} />
}

export function CardTitle({ className, ...props }: CardTitleProps) {
  return <h3 className={cn('font-heading text-title font-medium', className)} {...props} />
}

export function CardDescription({ className, ...props }: CardDescriptionProps) {
  return <p className={cn('text-body text-muted-foreground', className)} {...props} />
}

export function CardContent({ className, ...props }: CardContentProps) {
  return <div className={cn('p-4 pt-0', className)} {...props} />
}
