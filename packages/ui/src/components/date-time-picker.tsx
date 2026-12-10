import { format } from 'date-fns'
import { CalendarIcon, ClockIcon } from 'lucide-react'
import { useMemo, useState } from 'react'

import { cn } from '../lib/cn'
import { iconClassName } from '../lib/icon'
import { Button } from './button'
import { Calendar } from './calendar'
import { Input } from './input'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

function parseDateTime(value?: string | null): { date: Date | undefined; time: string } {
  if (!value) return { date: undefined, time: '00:00' }
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2}))?/.exec(value.trim())
  if (!match) return { date: undefined, time: '00:00' }
  const year = Number(match[1])
  const month = Number(match[2]) - 1
  const day = Number(match[3])
  const hours = match[4] ?? '00'
  const minutes = match[5] ?? '00'
  const parsed = new Date(year, month, day, Number(hours), Number(minutes))
  if (Number.isNaN(parsed.getTime())) return { date: undefined, time: '00:00' }
  return { date: parsed, time: `${hours}:${minutes}` }
}

function formatIsoDateTime(date: Date, time: string): string {
  const safeTime = /^\d{2}:\d{2}$/.test(time) ? time : '00:00'
  return `${format(date, 'yyyy-MM-dd')}T${safeTime}`
}

export type DateTimePickerProps = {
  id?: string
  value?: string | null
  onChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  allowClear?: boolean
}

export function DateTimePicker({
  id,
  value,
  onChange,
  placeholder = 'Selecione data e hora',
  disabled = false,
  className,
  allowClear = true,
}: DateTimePickerProps) {
  const [open, setOpen] = useState(false)
  const { date: selected, time } = useMemo(() => parseDateTime(value), [value])

  const handleTimeChange = (nextTime: string) => {
    const baseDate = selected ?? new Date()
    onChange?.(formatIsoDateTime(baseDate, nextTime))
  }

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
          <span className="truncate">
            {selected ? `${format(selected, 'dd/MM/yyyy')} ${time}` : placeholder}
          </span>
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
              onChange?.(formatIsoDateTime(date, time))
            } else if (allowClear) {
              onChange?.('')
            }
          }}
        />
        <div className="flex items-center justify-between gap-2 border-t border-border bg-surface-inset px-3 py-2">
          <div className="flex items-center gap-2">
            <ClockIcon className={cn(iconClassName.sm, 'text-muted-foreground')} aria-hidden />
            <Input
              type="time"
              aria-label="Hora"
              value={time}
              disabled={disabled}
              onChange={(e) => handleTimeChange(e.target.value)}
              className="h-control-sm w-28"
            />
          </div>
          <div className="flex items-center gap-1">
            {allowClear && selected ? (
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
            ) : null}
            <Button type="button" size="sm" onClick={() => setOpen(false)}>
              OK
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
