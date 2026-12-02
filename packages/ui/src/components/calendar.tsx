import { ChevronLeft, ChevronRight } from 'lucide-react'
import { DayPicker, type DayPickerProps } from 'react-day-picker'
import { ptBR } from 'react-day-picker/locale'

import { cn } from '../lib/cn'
import { buttonVariants } from './button'
import { iconClassName } from '../lib/icon'

export type CalendarProps = DayPickerProps

export function Calendar({ className, classNames, showOutsideDays = true, locale = ptBR, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      locale={locale}
      className={cn('p-2', className)}
      classNames={{
        months: 'flex flex-col gap-3',
        month: 'flex flex-col gap-2',
        month_caption: 'relative flex h-control-sm items-center justify-center',
        caption_label: 'text-label font-medium',
        nav: 'absolute inset-x-0 top-0 flex items-center justify-between px-1',
        button_previous: cn(
          buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
          'absolute left-1 z-10',
        ),
        button_next: cn(
          buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
          'absolute right-1 z-10',
        ),
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday: 'w-8 text-center text-caption text-muted-foreground',
        week: 'mt-1 flex w-full',
        day: 'relative p-0 text-center',
        day_button: cn(
          buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
          'size-8 text-caption font-normal aria-selected:opacity-100',
        ),
        selected:
          'rounded-md bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
        today: 'rounded-md bg-muted text-foreground',
        outside: 'text-muted-foreground opacity-50',
        disabled: 'text-muted-foreground opacity-50',
        range_start: 'rounded-l-md bg-primary text-primary-foreground',
        range_end: 'rounded-r-md bg-primary text-primary-foreground',
        range_middle: 'rounded-none bg-muted text-foreground',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === 'left' ? (
            <ChevronLeft className={iconClassName.sm} aria-hidden />
          ) : (
            <ChevronRight className={iconClassName.sm} aria-hidden />
          ),
      }}
      {...props}
    />
  )
}
