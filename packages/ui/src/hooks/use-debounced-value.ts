import { useEffect, useState } from 'react'

/** Delay padrão para caixas de pesquisa (evita filtrar a cada tecla). */
export const SEARCH_DEBOUNCE_MS = 500

/**
 * Espelha `value` com atraso. Útil em busca: o input fica imediato,
 * o filtro consome o valor debounced.
 */
export function useDebouncedValue<T>(value: T, delayMs: number = SEARCH_DEBOUNCE_MS): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs)
    return () => window.clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
