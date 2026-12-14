export type RecordInspectorMapValue = {
  key: string
  /** Rótulo amigável no lugar da chave. */
  label?: string
  /** Transforma o valor antes da renderização padrão. */
  map?: (value: unknown) => unknown
}

/**
 * Colunas do nível raiz.
 * `auto` = 2 quando campos ≥ `columnThreshold` **ou** há texto longo + campos curtos.
 */
export type RecordInspectorColumns = 1 | 2 | 'auto'

/** Peso visual de um valor na raiz (sem nomes de domínio). */
export type RecordInspectorEntryWeight = 'light' | 'heavy' | 'complex'

export type RecordInspectorLayoutOptions = {
  excludeKeys?: string[]
  excludeSubKeys?: string[]
  excludeInvalids?: boolean
  hideEmptyComplex?: boolean
  /** Comprimento mínimo de texto para `heavy`. Padrão: `160`. */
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
   * Colunas no nível raiz. Padrão: `auto`.
   * Aninhados continuam em 1 coluna. Não controla largura de overlay —
   * use `suggestRecordInspectorOverlaySize` no host se for modal.
   */
  columns?: RecordInspectorColumns
  /** Limite de campos para `columns: 'auto'`. Padrão: `8`. */
  columnThreshold?: number
  /** Texto ≥ este comprimento vira `heavy`. Padrão: `160`. */
  longTextThreshold?: number
}
