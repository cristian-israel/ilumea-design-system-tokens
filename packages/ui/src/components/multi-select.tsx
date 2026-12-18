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

export type MultiSelectOptionBadge = {
  label: string
  variant?: NonNullable<BadgeProps['variant']>
}

export type MultiSelectOption<V extends string | number = string> = {
  label: string
  value: V
  /** Contagem faceted (ex.: DataTable). */
  count?: number
  /** Etiqueta curta à esquerda (ex.: método HTTP GET/DELETE). */
  badge?: MultiSelectOptionBadge
}

export type MultiSelectProps<V extends string | number = string> = {
  options: readonly MultiSelectOption<V>[]
  value: V[]
  onChange: (value: V[]) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  size?: 'sm' | 'md'
  /** Caixa de busca. Padrão: true. */
  searchable?: boolean
  /** Botão selecionar / desmarcar os itens exibidos (filtrados + limitados). Padrão: true. */
  showSelectAll?: boolean
  showSelected?: boolean
  sortOptions?: boolean
  filterSearchOptions?: SelectFilterSearchField
  filterMode?: SelectFilterMode
  /** Limite de opções renderizadas. Padrão: 100. */
  maxDisplayedOptions?: number
  emptyMessage?: string
  searchPlaceholder?: string
}

export function MultiSelect<V extends string | number = string>({
  options,
  value,
  onChange,
  placeholder = 'Selecione…',
  disabled = false,
  className,
  size = 'md',
  searchable = true,
  showSelectAll = true,
  showSelected = false,
  sortOptions = true,
  filterSearchOptions = 'label',
  filterMode = 'contains',
  maxDisplayedOptions = DEFAULT_MAX_DISPLAYED_SELECT_OPTIONS,
  emptyMessage = 'Nenhuma opção encontrada.',
  searchPlaceholder = 'Buscar…',
}: MultiSelectProps<V>) {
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
    const selected = filtered.filter((option) => value.includes(option.value))
    const rest = filtered.filter((option) => !value.includes(option.value))
    const ordered = [...selected, ...rest]
    return {
      displayedOptions: limitSelectOptions(ordered, maxDisplayedOptions),
      filteredCount: ordered.length,
    }
  }, [
    sortedOptions,
    searchable,
    debouncedSearch,
    filterSearchOptions,
    filterMode,
    value,
    maxDisplayedOptions,
  ])

  const toggleValue = useCallback(
    (next: V) => {
      if (value.includes(next)) onChange(value.filter((item) => item !== next))
      else onChange([...value, next])
    },
    [value, onChange],
  )

  const allDisplayedSelected =
    displayedOptions.length > 0 && displayedOptions.every((option) => value.includes(option.value))

  const toggleDisplayed = () => {
    const displayedValues = displayedOptions.map((option) => option.value)
    if (allDisplayedSelected) {
      onChange(value.filter((item) => !displayedValues.includes(item)))
      return
    }
    onChange(Array.from(new Set([...value, ...displayedValues])))
  }

  return (
    <div className={cn('flex w-full min-w-0 flex-col gap-2', className)}>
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
              value.length === 0 && 'text-muted-foreground',
            )}
          >
            <span className="min-w-0 truncate">
              {value.length > 0 ? `${value.length} selecionado(s)` : placeholder}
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
            {showSelectAll ? (
              <div className="border-b border-border p-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  disabled={displayedOptions.length === 0}
                  onClick={toggleDisplayed}
                >
                  {allDisplayedSelected ? 'Desmarcar todos' : 'Selecionar todos'}
                </Button>
              </div>
            ) : null}
            <CommandList>
              <CommandEmpty>{emptyMessage}</CommandEmpty>
              <CommandGroup>
                {displayedOptions.map((option) => {
                  const selected = value.includes(option.value)
                  // value do cmdk precisa ser único (várias opções podem ter o mesmo label).
                  // A busca continua via shouldFilter={false} + filterSelectOptions.
                  return (
                    <CommandItem
                      key={String(option.value)}
                      value={String(option.value)}
                      keywords={[
                        option.label,
                        String(option.value),
                        option.badge?.label ?? '',
                      ].filter(Boolean)}
                      onSelect={() => toggleValue(option.value)}
                    >
                      {option.badge ? (
                        <Badge
                          variant={option.badge.variant ?? 'outline'}
                          className="pointer-events-none shrink-0 font-mono font-normal"
                        >
                          {option.badge.label}
                        </Badge>
                      ) : null}
                      <TruncatedText text={option.label} className="min-w-0 flex-1" />
                      {option.count != null ? (
                        <span className="text-caption text-muted-foreground tabular-nums">
                          {option.count}
                        </span>
                      ) : null}
                      <Check
                        className={cn(
                          iconClassName.sm,
                          'shrink-0',
                          selected ? 'opacity-100' : 'opacity-0',
                        )}
                        aria-hidden
                      />
                    </CommandItem>
                  )
                })}
              </CommandGroup>
              <SelectOptionsTruncatedHint
                displayedCount={displayedOptions.length}
                filteredCount={filteredCount}
              />
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {showSelected && value.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {value.map((item) => {
            const option = optionsMap.get(item)
            const methodBadge = option?.badge
            return (
              <Badge
                key={String(item)}
                variant={methodBadge?.variant ?? 'secondary'}
                className="cursor-pointer gap-1 font-normal"
                onClick={() => toggleValue(item)}
              >
                {methodBadge ? (
                  <span className="font-mono text-caption">{methodBadge.label}</span>
                ) : null}
                <TruncatedText text={option?.label ?? String(item)} />
                <span aria-hidden>×</span>
              </Badge>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
