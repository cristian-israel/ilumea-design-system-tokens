import { DataTable } from '@ilumea/app-kit'

import { clienteColumns } from '../../mocks/cliente-columns'
import { clientes } from '../../mocks/clientes'
import { consulta } from './origem-section'
import { Section } from './section'

export function BasicaSections() {
  return (
    <div className="flex flex-col gap-4">
      <Section
        title="Básica"
        description="Busca, Colunas, Limpar filtros e info no fim da toolbar."
      >
        <DataTable
          tableId="pg-basica"
          columns={clienteColumns}
          data={clientes}
          origem={consulta('pg-basica')}
          info={{
            title: 'Como ler esta lista',
            content:
              'A busca olha as colunas visíveis. Limpar filtros fica ao lado de Colunas.',
          }}
        />
      </Section>

      <Section title="Seleção" description="Checkbox de linha. Densidade e grade vêm de Preferências.">
        <DataTable
          tableId="pg-selecao"
          columns={clienteColumns}
          data={clientes}
          enableSelection
          origem={consulta('pg-selecao')}
        />
      </Section>
    </div>
  )
}
