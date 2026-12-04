import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '../lib/cn'

export type ItemProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  icon?: ReactNode
  title: ReactNode
  /** Linha intermediária (ex.: assunto na caixa de entrada). */
  subtitle?: ReactNode
  description?: ReactNode
  meta?: ReactNode
  actions?: ReactNode
}

/** Linha de lista genérica (ícone + título + meta). */
export function Item({
  className,
  icon,
  title,
  subtitle,
  description,
  meta,
  actions,
  ...props
}: ItemProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-lg px-3 py-2.5 text-body text-foreground',
        className,
      )}
      {...props}
    >
      {icon ? <div className="mt-0.5 shrink-0 text-muted-foreground">{icon}</div> : null}
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <p className="min-w-0 flex-1 truncate font-medium">{title}</p>
          {meta ? <div className="shrink-0 text-caption text-muted-foreground">{meta}</div> : null}
        </div>
        {subtitle ? <div className="mt-0.5 truncate text-body text-foreground">{subtitle}</div> : null}
        {description ? (
          <div className="mt-0.5 text-caption text-muted-foreground">{description}</div>
        ) : null}
      </div>
      {actions ? <div className="shrink-0 self-center">{actions}</div> : null}
    </div>
  )
}

export type ItemGroupProps = HTMLAttributes<HTMLDivElement> & {
  label?: ReactNode
}

export function ItemGroup({ className, label, children, ...props }: ItemGroupProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)} {...props}>
      {label ? (
        <p className="px-3 text-caption font-medium text-muted-foreground">{label}</p>
      ) : null}
      <div className="flex flex-col divide-y divide-border rounded-lg border border-border bg-card">
        {children}
      </div>
    </div>
  )
}
