import type { ColumnFilterValue, DataTableQueryState } from '@cristian-israel/ilumea_app_kit'

import { type Cliente, clientes } from './clientes'

const cidades = [
  'Florianópolis',
  'Joinville',
  'Blumenau',
  'Chapecó',
  'Lages',
  'Criciúma',
  'Itajaí',
  'São José',
  'Bombinhas',
]
const statuses: Cliente['status'][] = ['ativo', 'pendente', 'bloqueado']

/** Catálogo falso grande só pro modo servidor do playground. */
export const clientesCatalogo: Cliente[] = Array.from({ length: 64 }, (_, index) => {
  const base = clientes[index % clientes.length]!
  const n = index + 1
  return {
    ...base,
    id: `srv-${n}`,
    nome: `${base.nome} #${n}`,
    cidade: cidades[index % cidades.length]!,
    status: statuses[index % statuses.length]!,
    score: 20 + ((index * 7) % 80),
    limite: 5000 + index * 2500,
    ativo: index % 5 !== 0,
  }
})

function matchesGlobal(row: Cliente, query: string) {
  if (!query.trim()) return true
  const haystack = [
    row.nome,
    row.cidade,
    row.status,
    String(row.score),
    String(row.limite),
    row.tags.join(' '),
    row.segmentos.join(' '),
  ]
    .join(' ')
    .toLowerCase()
  return haystack.includes(query.trim().toLowerCase())
}

function matchesColumnFilters(row: Cliente, state: DataTableQueryState) {
  return state.columnFilters.every((filter) => {
    const value = (row as Record<string, unknown>)[filter.id]
    const raw = filter.value as ColumnFilterValue
    if (raw == null || raw === '') return true
    if (Array.isArray(raw)) {
      if (raw.length === 0) return true
      if (Array.isArray(value)) return raw.some((item) => value.map(String).includes(String(item)))
      return raw.map(String).includes(String(value ?? ''))
    }
    if (typeof raw === 'boolean') return Boolean(value) === raw
    if (typeof raw === 'object' && 'min' in raw) {
      const n = typeof value === 'number' ? value : Number(value)
      if (!Number.isFinite(n)) return false
      const min = raw.min
      const max = raw.max
      if (min != null && n < min) return false
      if (max != null && n > max) return false
      return true
    }
    if (typeof raw === 'object' && 'mode' in raw) {
      const day = String(value ?? '').slice(0, 10)
      if (raw.mode === 'exact') return !raw.date || day === raw.date
      if (raw.from && day < raw.from) return false
      if (raw.to && day > raw.to) return false
      return true
    }
    return String(value ?? '')
      .toLowerCase()
      .includes(String(raw).toLowerCase())
  })
}

function sortRows(rows: Cliente[], state: DataTableQueryState) {
  if (state.sorting.length === 0) return rows
  const [{ id, desc }] = state.sorting
  return [...rows].sort((a, b) => {
    const left = (a as Record<string, unknown>)[id!]
    const right = (b as Record<string, unknown>)[id!]
    const cmp = String(left ?? '').localeCompare(String(right ?? ''), 'pt-BR', { numeric: true })
    return desc ? -cmp : cmp
  })
}

export type ClientesServerPage = {
  rows: Cliente[]
  rowCount: number
}

/** “API” simulada: atraso + filtro/ordem/página no host (não na DataTable). */
export async function fetchClientesServerPage(
  state: DataTableQueryState,
  delayMs = 450,
): Promise<ClientesServerPage> {
  await new Promise((resolve) => setTimeout(resolve, delayMs))
  const filtered = sortRows(
    clientesCatalogo.filter(
      (row) => matchesGlobal(row, state.globalFilter) && matchesColumnFilters(row, state),
    ),
    state,
  )
  const start = state.pageIndex * state.pageSize
  return {
    rowCount: filtered.length,
    rows: filtered.slice(start, start + state.pageSize),
  }
}
