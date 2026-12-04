import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'

export type TimelineItemData = {
  id: string
  title: ReactNode
  description?: ReactNode
  meta?: ReactNode
  icon?: ReactNode
}

export type TimelineProps = ComponentProps<'ol'> & {
  items: TimelineItemData[]
}

/** Feed vertical neutro de eventos. */
export function Timeline({ className, items, ...props }: TimelineProps) {
  return (
    <ol className={cn('relative flex flex-col gap-0', className)} {...props}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1
        return (
          <li key={item.id} className="relative flex gap-3 pb-6 last:pb-0">
            {!isLast ? (
              <span
                aria-hidden
                className="absolute top-8 bottom-0 left-[0.9375rem] w-px bg-border"
              />
            ) : null}
            <div className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
              {item.icon ?? <span className="size-1.5 rounded-full bg-primary" aria-hidden />}
            </div>
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <p className="font-medium text-foreground">{item.title}</p>
                {item.meta ? (
                  <span className="text-caption text-muted-foreground">{item.meta}</span>
                ) : null}
              </div>
              {item.description ? (
                <p className="mt-1 text-caption text-muted-foreground">{item.description}</p>
              ) : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
