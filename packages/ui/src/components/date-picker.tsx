import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { useMemo, useState } from 'react'

import { cn } from '../lib/cn'
import { iconClassName } from '../lib/icon'
import { Button } from './button'
import { Calendar } from './calendar'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

function parseIsoDate(value?: string | null): Date | undefined {
  if (!value) return undefined
  const dateOnly = value.slice(0, 10)
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOnly)
  if (!match) return undefined
  const year = Number(match[1])
  const month = Number(match[2]) - 1
  const day = Number(match[3])
  const parsed = new Date(year, month, day)
  if (Number.isNaN(parsed.getTime())) return undefined
  return parsed
}

export type DatePickerProps = {
  id?: string
  value?: string | null
  onChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  allowClear?: boolean
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = 'Selecione a data',
  disabled = false,
  className,
  allowClear = true,
}: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const selected = useMemo(() => parseIsoDate(value), [value])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          className={cn(
            'w-full justify-between font-normal',
            !selected && 'text-muted-foreground',
            className,
          )}
        >
          <span className="truncate">{selected ? format(selected, 'dd/MM/yyyy') : placeholder}</span>
          <CalendarIcon className={cn(iconClassName.sm, 'shrink-0 opacity-50')} aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto overflow-hidden p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          onSelect={(date) => {
            if (date) {
              onChange?.(format(date, 'yyyy-MM-dd'))
              setOpen(false)
            } else if (allowClear) {
              onChange?.('')
            }
          }}
        />
        {allowClear && selected ? (
          <div className="flex justify-end border-t border-border p-2">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                onChange?.('')
                setOpen(false)
              }}
            >
              Limpar
            </Button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}
