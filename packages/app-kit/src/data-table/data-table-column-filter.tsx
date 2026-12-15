import {
  Button,
  DatePicker,
  Input,
  Label,
  MultiSelect,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@cristian-israel/ilumea_ui'
import type { Column } from '@tanstack/react-table'

import type { ColumnConfig, ColumnFilterOption, ColumnFilterValue } from './types'

const ALL = '__all__'

type Props<T> = {
  column: ColumnConfig<T>
  tableColumn: Column<T, unknown>
  onFilterApplied: () => void
}

function setFilter<T>(
  tableColumn: Column<T, unknown>,
  value: ColumnFilterValue,
  onFilterApplied: () => void,
) {
  tableColumn.setFilterValue(isCleared(value) ? undefined : value)
  onFilterApplied()
}

function isCleared(value: ColumnFilterValue): boolean {
  if (value == null || value === '') return true
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === 'object') {
    if ('mode' in value) {
      if (value.mode === 'exact') return !value.date
      return !value.from && !value.to
    }
    if ('min' in value || 'max' in value) return value.min == null && value.max == null
  }
  return false
}

function asNumberRange(value: unknown): { min?: number; max?: number } {
  if (value && typeof value === 'object' && !Array.isArray(value) && ('min' in value || 'max' in value)) {
    return value as { min?: number; max?: number }
  }
  if (typeof value === 'number') return { min: value, max: value }
  return {}
}

function asDateFilter(
  value: unknown,
  defaultMode: 'exact' | 'range',
): { mode: 'exact'; date?: string } | { mode: 'range'; from?: string; to?: string } {
  if (value && typeof value === 'object' && 'mode' in value) {
    return value as { mode: 'exact'; date?: string } | { mode: 'range'; from?: string; to?: string }
  }
  if (typeof value === 'string' && value) return { mode: 'exact', date: value.slice(0, 10) }
  return defaultMode === 'range' ? { mode: 'range' } : { mode: 'exact' }
}

function asStringList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String)
  if (typeof value === 'string' && value.trim()) return [value]
  return []
}

function parseCommaList(raw: string): string[] {
  return raw
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
}

function facetCount(map: Map<unknown, number>, value: string): number {
  let total = 0
  for (const [key, count] of map.entries()) {
    if (key === value || String(key) === value) {
      total += count
      continue
    }
    if (Array.isArray(key) && key.map(String).includes(value)) {
      total += count
    }
  }
  return total
}

/**
 * Anexa `count` via facets. Quando o mapa faceted existe, opções com count 0
 * saem da lista (exceto as já selecionadas, para poder desmarcar).
 */
function withFacetCounts(
  options: ColumnFilterOption[],
  tableColumn: Column<unknown, unknown>,
  selected: string[],
): ColumnFilterOption[] {
  try {
    const faceted = tableColumn.getFacetedUniqueValues()
    if (!faceted || faceted.size === 0) return options
    const selectedSet = new Set(selected)
    return options
      .map((option) => ({
        ...option,
        count: option.count ?? facetCount(faceted, option.value),
      }))
      .filter((option) => (option.count ?? 0) > 0 || selectedSet.has(option.value))
  } catch {
    return options
  }
}

function MultiselectFilter<T>({
  options,
  value,
  tableColumn,
  onFilterApplied,
  freeformPlaceholder = 'a, b, c',
}: {
  options: ColumnFilterOption[]
  value: unknown
  tableColumn: Column<T, unknown>
  onFilterApplied: () => void
  freeformPlaceholder?: string
}) {
  const selected = asStringList(value)
  const optionsWithCounts = withFacetCounts(
    options,
    tableColumn as Column<unknown, unknown>,
    selected,
  )

  if (options.length === 0) {
    return (
      <Input
        value={selected.join(', ')}
        onChange={(event) => {
          setFilter(tableColumn, parseCommaList(event.target.value), onFilterApplied)
        }}
        placeholder={freeformPlaceholder}
        className="h-control-sm text-caption"
      />
    )
  }

  return (
    <MultiSelect
      size="sm"
      options={optionsWithCounts}
      value={selected}
      onChange={(next) => setFilter(tableColumn, next, onFilterApplied)}
      placeholder="Selecionar…"
      searchable
      showSelectAll
    />
  )
}

export function DataTableColumnFilter<T>({ column, tableColumn, onFilterApplied }: Props<T>) {
  const raw = tableColumn.getFilterValue() as ColumnFilterValue
  const options = column.filterOptions ?? []
  const dateDefault = column.defaultDateFilterMode ?? 'exact'

  // Texto: contém (string) ou multiselect (string[] / filterOptions / lista com vírgula).
  if (column.type === 'string' || column.type === 'record') {
    if (options.length > 0 || Array.isArray(raw)) {
      return (
        <div className="flex flex-col gap-2">
          {options.length > 0 ? (
            <MultiselectFilter
              options={options}
              value={raw}
              tableColumn={tableColumn}
              onFilterApplied={onFilterApplied}
            />
          ) : (
            <Input
              value={asStringList(raw).join(', ')}
              onChange={(event) => {
                const next = parseCommaList(event.target.value)
                setFilter(tableColumn, next.length <= 1 ? (next[0] ?? '') : next, onFilterApplied)
              }}
              placeholder="texto ou a, b, c"
              className="h-control-sm text-caption"
            />
          )}
        </div>
      )
    }

    return (
      <Input
        value={typeof raw === 'string' ? raw : ''}
        onChange={(event) => {
          const text = event.target.value
          if (text.includes(',')) {
            setFilter(tableColumn, parseCommaList(text), onFilterApplied)
            return
          }
          setFilter(tableColumn, text, onFilterApplied)
        }}
        placeholder={`${column.title} (ou a, b)`}
        className="h-control-sm text-caption"
      />
    )
  }

  // select de célula = sempre multiselect no filtro (nunca Select único).
  if (column.type === 'select') {
    return (
      <MultiselectFilter
        options={options}
        value={raw}
        tableColumn={tableColumn}
        onFilterApplied={onFilterApplied}
      />
    )
  }

  if (column.type === 'boolean') {
    const current = typeof raw === 'boolean' ? (raw ? 'true' : 'false') : ALL
    return (
      <Select
        value={current}
        onValueChange={(value) => {
          if (value === ALL) setFilter(tableColumn, undefined, onFilterApplied)
          else setFilter(tableColumn, value === 'true', onFilterApplied)
        }}
      >
        <SelectTrigger size="sm">
          <SelectValue placeholder={column.title} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Todos</SelectItem>
          <SelectItem value="true">Sim</SelectItem>
          <SelectItem value="false">Não</SelectItem>
        </SelectContent>
      </Select>
    )
  }

  if (column.type === 'number' || column.type === 'currency') {
    const range = asNumberRange(raw)
    return (
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-1">
          <Label className="text-caption text-muted-foreground">Mínimo</Label>
          <Input
            type="number"
            step={column.type === 'currency' ? '0.01' : '1'}
            value={range.min ?? ''}
            onChange={(event) => {
              const min = event.target.value === '' ? undefined : Number(event.target.value)
              setFilter(
                tableColumn,
                { min: Number.isFinite(min as number) ? min : undefined, max: range.max },
                onFilterApplied,
              )
            }}
            className="h-control-sm text-caption"
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label className="text-caption text-muted-foreground">Máximo</Label>
          <Input
            type="number"
            step={column.type === 'currency' ? '0.01' : '1'}
            value={range.max ?? ''}
            onChange={(event) => {
              const max = event.target.value === '' ? undefined : Number(event.target.value)
              setFilter(
                tableColumn,
                { min: range.min, max: Number.isFinite(max as number) ? max : undefined },
                onFilterApplied,
              )
            }}
            className="h-control-sm text-caption"
          />
        </div>
      </div>
    )
  }

  if (
    column.type === 'multiSelect' ||
    column.type === 'arrayString' ||
    column.type === 'arrayNumber'
  ) {
    return (
      <MultiselectFilter
        options={options}
        value={raw}
        tableColumn={tableColumn}
        onFilterApplied={onFilterApplied}
      />
    )
  }

  if (column.type === 'date' || column.type === 'dateTime' || column.type === 'dateTimeSecond') {
    const current = asDateFilter(raw, dateDefault)
    return (
      <div className="flex flex-col gap-2">
        <Select
          value={current.mode}
          onValueChange={(mode) => {
            if (mode === 'exact') setFilter(tableColumn, { mode: 'exact' }, onFilterApplied)
            else setFilter(tableColumn, { mode: 'range' }, onFilterApplied)
          }}
        >
          <SelectTrigger size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="exact">Data específica</SelectItem>
            <SelectItem value="range">Período</SelectItem>
          </SelectContent>
        </Select>
        {current.mode === 'exact' ? (
          <DatePicker
            value={current.date ?? ''}
            onChange={(date) =>
              setFilter(tableColumn, { mode: 'exact', date: date || undefined }, onFilterApplied)
            }
            placeholder="Data"
          />
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-1">
              <Label className="text-caption text-muted-foreground">De</Label>
              <DatePicker
                value={current.from ?? ''}
                onChange={(from) =>
                  setFilter(
                    tableColumn,
                    { mode: 'range', from: from || undefined, to: current.to },
                    onFilterApplied,
                  )
                }
                placeholder="Início"
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label className="text-caption text-muted-foreground">Até</Label>
              <DatePicker
                value={current.to ?? ''}
                onChange={(to) =>
                  setFilter(
                    tableColumn,
                    { mode: 'range', from: current.from, to: to || undefined },
                    onFilterApplied,
                  )
                }
                placeholder="Fim"
              />
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <Input
        value={typeof raw === 'string' ? raw : ''}
        onChange={(event) => setFilter(tableColumn, event.target.value, onFilterApplied)}
        placeholder={column.title}
        className="h-control-sm text-caption"
      />
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={() => setFilter(tableColumn, undefined, onFilterApplied)}
      >
        Limpar
      </Button>
    </div>
  )
}
