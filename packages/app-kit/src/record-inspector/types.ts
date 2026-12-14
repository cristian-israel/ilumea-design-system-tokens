import type { ColumnBadgeConfig } from '../data-table/types'

export type RecordInspectorMapValue = {
  key: string
  /** Rótulo amigável no lugar da chave (match case-insensitive). */
  label?: string
  /** Transforma o valor antes da renderização padrão. */
  map?: (value: unknown) => unknown
  /** Badges por valor para esta chave (precede `badges` global). */
  badges?: ColumnBadgeConfig<unknown>
}

/**
 * Resolve FK/id → texto legível. O host monta o dicionário; o DS não faz fetch
 * e não conhece nomes de domínio.
 */
export type RecordInspectorLookup = {
  /** Match da chave (ex.: `k => /id_assunto|assunto_id/i.test(k)`). */
  matchKey: (key: string) => boolean
  /** Resolve o valor cru → texto (null/undefined = render padrão). Sync. */
  resolve: (
    value: unknown,
    ctx: { key: string; path: string[]; root: unknown },
  ) => string | null | undefined
  /** Rótulo opcional da linha quando o lookup aplicar. */
  label?: string
  /** Mostra o id cru em muted; copy usa o id. Padrão: `true`. */
  showRawId?: boolean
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
  /** Rótulos / transforms / badges opcionais por chave (match case-insensitive). */
  mapValues?: RecordInspectorMapValue[]
  /** Badges pelo valor (status genérico). Precedência: mapValues.badges → este → boolean/padrão. */
  badges?: ColumnBadgeConfig<unknown>
  /** Resolvers id→nome fornecidos pelo host. */
  lookups?: RecordInspectorLookup[]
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
