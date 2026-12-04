import { DataTable } from '@cristian-israel/ilumea_app_kit'

import { clienteColumns } from '../../mocks/cliente-columns'
import type { Cliente } from '../../mocks/clientes'
import { consulta } from './origem-section'
import { Section } from './section'

type BasicaSectionsProps = {
  data: Cliente[]
}

export function BasicaSections({ data }: BasicaSectionsProps) {
  return (
    <div className="flex flex-col gap-4">
      <Section
        title="Básica"
        description="Busca, Colunas, Limpar filtros e info no fim da toolbar. Dataset via toggle Demo/Worst."
      >
        <DataTable
          tableId="pg-basica"
          columns={clienteColumns}
          data={data}
          preencherAltura={false}
          origem={consulta('pg-basica')}
          info={{
            title: 'Como ler esta lista',
            content:
              'A busca olha as colunas visíveis. Limpar filtros fica ao lado de Colunas.',
          }}
        />
      </Section>

      <Section title="Seleção" description="Switch de linha. Densidade e grade vêm de Preferências.">
        <DataTable
          tableId="pg-selecao"
          columns={clienteColumns}
          data={data}
          enableSelection
          preencherAltura={false}
          origem={consulta('pg-selecao')}
        />
      </Section>
    </div>
  )
}
