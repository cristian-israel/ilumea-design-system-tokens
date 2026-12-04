import { DataTable, setLastUpdate, type DataTableQueryState } from '@cristian-israel/ilumea_app_kit'
import { useCallback, useRef, useState } from 'react'

import { clienteColumns } from '../../mocks/cliente-columns'
import type { Cliente } from '../../mocks/clientes'
import { fetchClientesServerPage } from '../../mocks/clientes-server'
import { consulta } from './origem-section'
import { Section } from './section'

const LAST_UPDATED_KEY = 'pg-servidor'

export function ServidorSection() {
  const [rows, setRows] = useState<Cliente[]>([])
  const [rowCount, setRowCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const requestId = useRef(0)
  const lastQuery = useRef<DataTableQueryState | null>(null)

  const load = useCallback(async (state: DataTableQueryState) => {
    lastQuery.current = state
    const id = ++requestId.current
    setLoading(true)
    setError(null)
    try {
      const page = await fetchClientesServerPage(state)
      if (id !== requestId.current) return
      setRows(page.rows)
      setRowCount(page.rowCount)
      setLastUpdate(LAST_UPDATED_KEY, new Date())
    } catch (err) {
      if (id !== requestId.current) return
      setError(err instanceof Error ? err.message : 'Falha na API simulada')
      setRows([])
      setRowCount(0)
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [])

  return (
    <Section
      title="Modo servidor"
      description="Paginação/filtro no host via onStateChange. Origem consulta: o playground chama setLastUpdate após cada carga."
    >
      <DataTable
        tableId="pg-servidor"
        mode="server"
        columns={clienteColumns}
        data={rows}
        rowCount={rowCount}
        isLoading={loading}
        error={error}
        onStateChange={load}
        preencherAltura={false}
        origem={consulta(LAST_UPDATED_KEY)}
        reload={{
          onClick: () => {
            if (lastQuery.current) void load(lastQuery.current)
          },
          disabled: loading || !lastQuery.current,
        }}
        info={{
          title: 'Modo servidor + consulta',
          content:
            'mode=server só emite estado. O host busca, devolve data/rowCount e registra a carga com setLastUpdate (rodapé consulta).',
        }}
      />
    </Section>
  )
}
