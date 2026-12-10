import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '../lib/cn'

export type FormCols = 1 | 2 | 3

const colsClass: Record<FormCols, string> = {
  1: 'grid-cols-1 max-w-xl',
  2: 'grid-cols-1 sm:grid-cols-2 max-w-3xl',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl',
}

const spanClass: Record<1 | 2 | 3, string> = {
  1: 'col-span-1',
  2: 'col-span-1 sm:col-span-2',
  3: 'col-span-1 sm:col-span-2 lg:col-span-3',
}

export type FormBodyProps = {
  cols?: FormCols
  children: ReactNode
  className?: string
}

/** Grid de campos — agnóstico de modal/sheet/página. */
export function FormBody({ cols = 1, children, className }: FormBodyProps) {
  return (
    <div className={cn('grid w-full gap-3 [&>*]:min-w-0', colsClass[cols], className)}>
      {children}
    </div>
  )
}

export type FormFieldSlotProps = HTMLAttributes<HTMLDivElement> & {
  colSpan?: 1 | 2 | 3
}

export function FormFieldSlot({ colSpan = 1, className, ...props }: FormFieldSlotProps) {
  return <div className={cn('min-w-0', spanClass[colSpan], className)} {...props} />
}
