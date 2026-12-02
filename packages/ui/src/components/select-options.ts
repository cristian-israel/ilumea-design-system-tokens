export type SelectFilterSearchField = 'value' | 'label'
export type SelectFilterMode = 'contains' | 'equal'

export const DEFAULT_MAX_DISPLAYED_SELECT_OPTIONS = 100

export type SelectOptionLike = {
  label: string
  value: string | number
}

export function filterSelectOptions<T extends SelectOptionLike>(
  options: readonly T[],
  search: string,
  filterSearchOptions: SelectFilterSearchField = 'label',
  filterMode: SelectFilterMode = 'contains',
): T[] {
  if (!search) return options.slice()

  const needle = search.toLowerCase()
  return options.filter((option) => {
    const haystack = String(option[filterSearchOptions]).toLowerCase()
    if (filterMode === 'equal') return haystack === needle
    return haystack.includes(needle)
  })
}

export function limitSelectOptions<T>(
  options: readonly T[],
  maxDisplayedOptions = DEFAULT_MAX_DISPLAYED_SELECT_OPTIONS,
): T[] {
  if (maxDisplayedOptions <= 0) return options.slice()
  return options.slice(0, maxDisplayedOptions)
}
