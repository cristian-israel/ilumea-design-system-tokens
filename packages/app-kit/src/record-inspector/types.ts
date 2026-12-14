export type RecordInspectorMapValue = {
  key: string
  /** Rótulo amigável no lugar da chave. */
  label?: string
  /** Transforma o valor antes da renderização padrão. */
  map?: (value: unknown) => unknown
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
}
