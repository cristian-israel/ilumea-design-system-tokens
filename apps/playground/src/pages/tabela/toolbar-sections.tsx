import { DataTable, setLastUpdate, type ToolbarDependency } from '@cristian-israel/ilumea_app_kit'
import { toast } from '@cristian-israel/ilumea_ui'
import { Archive } from 'lucide-react'
import { useState } from 'react'

import { clienteColumns } from '../../mocks/cliente-columns'
import { clientes, type Cliente } from '../../mocks/clientes'
import { openNovoCliente } from './novo-cliente'
import { consulta } from './origem-section'
import { Section } from './section'

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const dependencies: ToolbarDependency[] = [
  {
    id: 'filiais',
    label: 'Filiais',
    onClick: () => toast.info('Lookup filiais'),
  },
  {
    id: 'regioes',
    label: 'Regiões',
    onClick: () => toast.info('Lookup regiões'),
  },
]

export function ToolbarSections() {
  const [rows, setRows] = useState<Cliente[]>(clientes)
  const [loadingRefresh, setLoadingRefresh] = useState(false)

  const reload = {
    onClick: async () => {
      setLoadingRefresh(true)
      await sleep(700)
      setRows([...clientes])
      setLoadingRefresh(false)
      setLastUpdate('pg-toolbar-reload', new Date())
      setLastUpdate('pg-toolbar-deps', new Date())
      setLastUpdate('pg-toolbar-novo', new Date())
      setLastUpdate('pg-toolbar-completa', new Date())
      toast.success('Lista atualizada')
    },
  }

  return (
    <>
      <Section
        title="Toolbar · Baixar"
        description="Só a seção Baixar. JSON, CSV ou Excel das linhas filtradas."
      >
        <DataTable
          tableId="pg-toolbar-baixar"
          columns={clienteColumns}
          data={clientes}
          download
          preencherAltura={false}
          origem={consulta('pg-toolbar-baixar')}
        />
      </Section>

      <Section
        title="Toolbar · Extras"
        description="Ações específicas desta tabela, entre Baixar e a seção da lista."
      >
        <DataTable
          tableId="pg-toolbar-extras"
          columns={clienteColumns}
          data={clientes}
          preencherAltura={false}
          extras={[
            {
              id: 'arquivar',
              label: 'Arquivar',
              icon: Archive,
              onClick: () => toast.info('Ação específica desta tabela'),
            },
          ]}
          origem={consulta('pg-toolbar-extras')}
        />
      </Section>

      <Section
        title="Toolbar · Lista · Recarregar"
        description="Só Recarregar na seção da lista."
      >
        <DataTable
          tableId="pg-toolbar-reload"
          columns={clienteColumns}
          data={rows}
          isLoading={loadingRefresh}
          reload={reload}
          preencherAltura={false}
          origem={consulta('pg-toolbar-reload')}
        />
      </Section>

      <Section
        title="Toolbar · Lista · Dependências"
        description="Dependências + Recarregar. Com mais de um item, aparece Recarregar todas."
      >
        <DataTable
          tableId="pg-toolbar-deps"
          columns={clienteColumns}
          data={clientes}
          reload={reload}
          dependencies={dependencies}
          preencherAltura={false}
          origem={consulta('pg-toolbar-deps')}
        />
      </Section>

      <Section
        title="Toolbar · Lista · Novo"
        description="Novo na seção da lista. Aqui abre o form modal."
      >
        <DataTable
          tableId="pg-toolbar-novo"
          columns={clienteColumns}
          data={clientes}
          novo={{ onClick: openNovoCliente }}
          preencherAltura={false}
          origem={consulta('pg-toolbar-novo')}
        />
      </Section>

      <Section
        title="Toolbar · Info"
        description="Última seção da toolbar, sozinha. Abre a instrução da tabela."
      >
        <DataTable
          tableId="pg-toolbar-info"
          columns={clienteColumns}
          data={clientes}
          preencherAltura={false}
          info={{
            title: 'Como ler esta lista',
            content:
              'A busca olha as colunas visíveis. O botão de informações fica sempre por último.',
          }}
          origem={consulta('pg-toolbar-info')}
        />
      </Section>

      <Section
        title="Toolbar · Completa"
        description="Todas as seções juntas: Baixar → Extras → Novo / Dependências / Recarregar → Info."
      >
        <DataTable
          tableId="pg-toolbar-completa"
          columns={clienteColumns}
          data={clientes}
          download
          preencherAltura={false}
          extras={[
            {
              id: 'arquivar',
              label: 'Arquivar',
              icon: Archive,
              onClick: () => toast.info('Ação específica desta tabela'),
            },
          ]}
          reload={reload}
          dependencies={dependencies}
          novo={{ onClick: openNovoCliente }}
          info={{
            title: 'Seções',
            content: 'Baixar escolhe JSON, CSV ou Excel. Info fica sozinho no fim.',
          }}
          origem={consulta('pg-toolbar-completa')}
        />
      </Section>
    </>
  )
}
