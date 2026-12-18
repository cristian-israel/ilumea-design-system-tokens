import { Check, ChevronsUpDown } from 'lucide-react'
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { useDebouncedValue } from '../hooks/use-debounced-value'
import { cn } from '../lib/cn'
import { iconClassName } from '../lib/icon'
import { Badge, type BadgeProps } from './badge'
import { Button } from './button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from './command'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import {
  DEFAULT_MAX_DISPLAYED_SELECT_OPTIONS,
  filterSelectOptions,
  limitSelectOptions,
  type SelectFilterMode,
  type SelectFilterSearchField,
} from './select-options'
import { SelectOptionsTruncatedHint } from './select-options-truncated-hint'
import { TruncatedText } from './truncated-text'

export type SingleSelectOptionBadge = {
  label: string
  variant?: NonNullable<BadgeProps['variant']>
}

export type SingleSelectOption<V extends string | number = string> = {
  label: string
  value: V
  /** Etiqueta curta opcional exibida ao lado do rótulo (ex.: status "Inativo"). */
  badge?: SingleSelectOptionBadge
}

export type SingleSelectProps<V extends string | number = string> = {
  options: readonly SingleSelectOption<V>[]
  value?: V | null
  onChange?: (value: V) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  size?: 'sm' | 'md'
  /** Caixa de busca. Padrão: true. */
  searchable?: boolean
  sortOptions?: boolean
  filterSearchOptions?: SelectFilterSearchField
  filterMode?: SelectFilterMode
  /** Limite de opções renderizadas. Padrão: 100. */
  maxDisplayedOptions?: number
  emptyMessage?: string
  searchPlaceholder?: string
}

export function SingleSelect<V extends string | number = string>({
  options,
  value,
  onChange,
  placeholder = 'Selecione…',
  disabled = false,
  className,
  size = 'md',
  searchable = true,
  sortOptions = true,
  filterSearchOptions = 'label',
  filterMode = 'contains',
  maxDisplayedOptions = DEFAULT_MAX_DISPLAYED_SELECT_OPTIONS,
  emptyMessage = 'Nenhuma opção encontrada.',
  searchPlaceholder = 'Buscar…',
}: SingleSelectProps<V>) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const [popoverWidth, setPopoverWidth] = useState<number>()

  useLayoutEffect(() => {
    if (!triggerRef.current) return
    const observer = new ResizeObserver(() => {
      if (triggerRef.current) setPopoverWidth(triggerRef.current.offsetWidth)
    })
    observer.observe(triggerRef.current)
    return () => observer.disconnect()
  }, [])

  const optionsMap = useMemo(
    () => new Map(options.map((option) => [option.value, option])),
    [options],
  )

  const sortedOptions = useMemo(
    () =>
      sortOptions
        ? [...options].sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'))
        : options,
    [options, sortOptions],
  )

  const { displayedOptions, filteredCount } = useMemo(() => {
    const filtered = searchable
      ? filterSelectOptions(sortedOptions, debouncedSearch, filterSearchOptions, filterMode)
      : sortedOptions.slice()
    return {
      displayedOptions: limitSelectOptions(filtered, maxDisplayedOptions),
      filteredCount: filtered.length,
    }
  }, [
    sortedOptions,
    searchable,
    debouncedSearch,
    filterSearchOptions,
    filterMode,
    maxDisplayedOptions,
  ])

  const selectValue = useCallback(
    (next: V) => {
      onChange?.(next)
      setOpen(false)
      setSearch('')
    },
    [onChange],
  )

  const selectedOption = value != null ? optionsMap.get(value) : undefined
  const selectedLabel = selectedOption?.label ?? null

  return (
    <div className={cn('w-full min-w-0', className)}>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) setSearch('')
        }}
      >
        <PopoverTrigger asChild>
          <Button
            ref={triggerRef}
            type="button"
            variant="outline"
            size={size}
            disabled={disabled}
            role="combobox"
            aria-expanded={open}
            className={cn(
              'w-full min-w-0 max-w-full justify-between overflow-hidden font-normal',
              !selectedLabel && 'text-muted-foreground',
            )}
          >
            <span className="flex min-w-0 items-center gap-2">
              {selectedLabel ? (
                <TruncatedText text={selectedLabel} className="min-w-0" />
              ) : (
                <span className="min-w-0 truncate">{placeholder}</span>
              )}
              {selectedOption?.badge ? (
                <Badge
                  variant={selectedOption.badge.variant ?? 'secondary'}
                  className="pointer-events-none shrink-0 font-normal"
                >
                  {selectedOption.badge.label}
                </Badge>
              ) : null}
            </span>
            <ChevronsUpDown className={cn(iconClassName.sm, 'shrink-0 opacity-50')} aria-hidden />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto overflow-hidden p-0" style={{ width: popoverWidth }} align="start">
          <Command shouldFilter={false}>
            {searchable ? (
              <CommandInput
                placeholder={searchPlaceholder}
                value={search}
                onValueChange={setSearch}
                className="h-control-sm"
              />
            ) : null}
            <CommandList>
              <CommandEmpty>{emptyMessage}</CommandEmpty>
              <CommandGroup>
                {displayedOptions.map((option) => (
                  <CommandItem
                    key={String(option.value)}
                    value={String(option.value)}
                    keywords={[
                      option.label,
                      String(option.value),
                      option.badge?.label ?? '',
                    ].filter(Boolean)}
                    onSelect={() => selectValue(option.value)}
                  >
                    <TruncatedText text={option.label} className="min-w-0 flex-1" />
                    {option.badge ? (
                      <Badge
                        variant={option.badge.variant ?? 'secondary'}
                        className="pointer-events-none shrink-0 font-normal"
                      >
                        {option.badge.label}
                      </Badge>
                    ) : null}
                    <Check
                      className={cn(
                        iconClassName.sm,
                        'shrink-0',
                        value === option.value ? 'opacity-100' : 'opacity-0',
                      )}
                      aria-hidden
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
              <SelectOptionsTruncatedHint
                displayedCount={displayedOptions.length}
                filteredCount={filteredCount}
              />
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
