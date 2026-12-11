import type { ReactNode } from 'react'

import { cn } from '../lib/cn'

const widths = {
  sm: 'max-w-xl',
  md: 'max-w-3xl',
  lg: 'max-w-5xl',
  xl: 'max-w-7xl',
  full: 'max-w-none',
} as const

export type PageContainerProps = {
  children: ReactNode
  className?: string
  size?: keyof typeof widths
}

export function PageContainer({ children, className, size = 'full' }: PageContainerProps) {
  return (
    <div
      className={cn(
        'relative mx-auto flex h-full min-h-0 w-full flex-col overflow-auto px-4 py-4',
        widths[size],
        className,
      )}
    >
      {children}
    </div>
  )
}
