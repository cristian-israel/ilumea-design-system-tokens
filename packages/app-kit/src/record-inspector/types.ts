export type RecordInspectorMapValue = {
  key: string
  /** Rótulo amigável no lugar da chave. */
  label?: string
  /** Transforma o valor antes da renderização padrão. */
  map?: (value: unknown) => unknown
}

/**
 * Colunas no nível raiz.
 * Padrão `1` — lista única (mais legível).
 * `2` — metade/metade explícita (opt-in).
 * `auto` — hoje equivale a `1` (sem pack “inteligente”).
 */
export type RecordInspectorColumns = 1 | 2 | 'auto'

/** Peso visual de um valor (sem nomes de domínio). */
export type RecordInspectorEntryWeight = 'light' | 'heavy' | 'complex'

export type RecordInspectorLayoutOptions = {
  excludeKeys?: string[]
  excludeSubKeys?: string[]
  excludeInvalids?: boolean
  hideEmptyComplex?: boolean
  /** Comprimento mínimo de texto para tratar como prosa. Padrão: `160`. */
  longTextThreshold?: number
}

export type RecordInspectorProps = {
  data: unknown
  className?: string
  /** Chaves omitidas só no nível atual (raiz quando depth=0). */
  excludeKeys?: string[]
  /** Chaves omitidas em todos os níveis aninhados. */
  excludeSubKeys?: string[]
  /** Omite `null` e `undefined` (mantém `0` e `""`). */
  excludeInvalids?: boolean
  /** Esconde objetos/arrays vazios após filtros. Padrão: `true`. */
  hideEmptyComplex?: boolean
  /** Profundidade máxima de aninhamento. Padrão: `6`. */
  maxDepth?: number
  /** Rótulos / transforms opcionais por chave. */
  mapValues?: RecordInspectorMapValue[]
  /** Botão de copiar em primitivos. Padrão: `true`. */
  showCopy?: boolean
  /**
   * Colunas na raiz. Padrão: `1` (lista única).
   * `2` só quando o host pedir metade/metade. Sem rearranjo por “peso”.
   */
  columns?: RecordInspectorColumns
  /** Reservado; `auto` não muda o layout. Padrão: `8`. */
  columnThreshold?: number
  /** Texto ≥ este comprimento usa rótulo acima do valor. Padrão: `160`. */
  longTextThreshold?: number
}
