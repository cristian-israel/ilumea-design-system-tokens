import type { HTMLAttributes } from 'react'

import { cn } from '../lib/cn'
import { Skeleton } from './skeleton'

export function PageLoading({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex flex-col gap-4', className)} {...props}>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <Skeleton className="h-40 w-full rounded-lg" />
      <div className="grid gap-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  )
}

export function TableLoading({
  className,
  rows = 6,
  columns = 4,
  ...props
}: HTMLAttributes<HTMLDivElement> & { rows?: number; columns?: number }) {
  return (
    <div className={cn('flex flex-col gap-3', className)} {...props}>
      <div className="flex items-center gap-2">
        <Skeleton className="h-control-sm w-48" />
        <Skeleton className="ml-auto h-control-sm w-24" />
        <Skeleton className="h-control-sm size-control-sm" />
        <Skeleton className="h-control-sm size-control-sm" />
      </div>
      <div className="overflow-hidden rounded-lg border border-border">
        <div className="grid gap-0">
          <div
            className="grid gap-3 border-b border-border bg-card px-3 py-2"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }, (_, index) => (
              <Skeleton key={index} className="h-3 w-20" />
            ))}
          </div>
          {Array.from({ length: rows }, (_, row) => (
            <div
              key={row}
              className="grid gap-3 border-b border-border px-3 py-3 last:border-0"
              style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: columns }, (_, col) => (
                <Skeleton key={col} className="h-4 w-full" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
