import { DataTable } from '@cristian-israel/ilumea_app_kit'
import {
  Button,
  EmptyState,
  EmptyStateAction,
  PageLoading,
  TableLoading,
} from '@cristian-israel/ilumea_ui'
import { useState } from 'react'

import { clienteColumns } from '../../mocks/cliente-columns'
import { clientes } from '../../mocks/clientes'
import { openNovoCliente } from './novo-cliente'
import { consulta } from './origem-section'
import { Section } from './section'

export function EstadoSections() {
  const [modoEstado, setModoEstado] = useState<'dados' | 'vazio' | 'erro' | 'carregando'>('dados')

  return (
    <div className="flex flex-col gap-4">
      <Section title="Estados" description="Vazio, erro e carregando com EmptyState / skeleton de linhas.">
        <div className="mb-3 flex flex-wrap gap-2">
          {(['dados', 'vazio', 'erro', 'carregando'] as const).map((item) => (
            <Button
              key={item}
              size="sm"
              variant={modoEstado === item ? 'default' : 'outline'}
              onClick={() => setModoEstado(item)}
            >
              {item}
            </Button>
          ))}
        </div>
        <DataTable
          tableId="pg-estados"
          columns={clienteColumns}
          data={modoEstado === 'vazio' ? [] : clientes}
          isLoading={modoEstado === 'carregando'}
          error={modoEstado === 'erro' ? 'Falha simulada na API.' : null}
          emptyState="Nenhum cliente encontrado"
          preencherAltura={false}
          origem={consulta('pg-estados')}
        />
      </Section>

      <Section title="Empty e Loading soltos" description="Peças reutilizáveis fora da DataTable.">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-border">
            <EmptyState
              title="Nada por aqui"
              description="Crie o primeiro registro para começar."
              action={<EmptyStateAction onClick={openNovoCliente}>Novo cliente</EmptyStateAction>}
            />
          </div>
          <PageLoading />
        </div>
        <div className="mt-4">
          <TableLoading rows={4} columns={3} />
        </div>
      </Section>
    </div>
  )
}
