import type { ComponentProps, HTMLAttributes, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Button } from './button'

export function EmptyState({
  className,
  icon,
  title,
  description,
  action,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-2 px-4 py-10 text-center',
        className,
      )}
      {...props}
    >
      {icon ? <div className="text-muted-foreground">{icon}</div> : null}
      <p className="font-heading text-label font-medium text-foreground">{title}</p>
      {description ? <p className="max-w-sm text-caption text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  )
}

export function EmptyStateAction(props: ComponentProps<typeof Button>) {
  return <Button size="sm" {...props} />
}
