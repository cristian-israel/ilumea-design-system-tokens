import type { ReactNode } from 'react'

import { cn } from '../lib/cn'

export type ListPageShellProps = {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
}

/** Casca de tela de lista: título, descrição, ações e área da tabela (preenche a altura restante). */
export function ListPageShell({
  title,
  description,
  actions,
  children,
  className,
}: ListPageShellProps) {
  return (
    <div className={cn('flex h-full min-h-0 w-full flex-1 flex-col gap-4', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-heading text-title font-medium text-foreground">{title}</h1>
          {description ? (
            <p className="mt-1 text-body text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  )
}
