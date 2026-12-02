import {
  closeFormModal,
  DataTable,
  FormModalLayout,
  openFormModal,
  setLastUpdate,
  type DataSourceKind,
  type ToolbarAction,
  type ToolbarDependency,
} from '@ilumea/app-kit'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  EmptyStateAction,
  Input,
  Label,
  PageLoading,
  TableLoading,
  toast,
} from '@ilumea/ui'
import { Download, Plus, RefreshCw } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { clienteColumns } from '../mocks/cliente-columns'
import { clientes, type Cliente } from '../mocks/clientes'

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function Section({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="text-caption text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function NovoClienteForm({ onDone }: { onDone: () => void }) {
  const [nome, setNome] = useState('')
  const [cidade, setCidade] = useState('')
  const [busy, setBusy] = useState(false)

  return (
    <FormModalLayout
      busy={busy}
      onCancel={onDone}
      onSubmit={async () => {
        if (!nome.trim()) {
          toast.warning('Informe o nome')
          return
        }
        setBusy(true)
        await sleep(600)
        setBusy(false)
        toast.success('Cliente criado', { description: nome })
        onDone()
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="cliente-nome">Nome</Label>
        <Input id="cliente-nome" value={nome} onChange={(event) => setNome(event.target.value)} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="cliente-cidade">Cidade</Label>
        <Input id="cliente-cidade" value={cidade} onChange={(event) => setCidade(event.target.value)} />
      </div>
    </FormModalLayout>
  )
}

const ORIGEM_KEY = 'pg-origem'

function OrigemSection() {
  const [kind, setKind] = useState<DataSourceKind>('request')

  return (
    <Section
      title="Origem dos dados"
      description="O rodapé lê a chave. A tabela não busca nem abre socket."
    >
      <div className="mb-3 flex flex-wrap gap-2">
        {(
          [
            ['socket', 'Socket'],
            ['request', 'Requisição'],
            ['other', 'Outro'],
          ] as const
        ).map(([id, label]) => (
          <Button
            key={id}
            size="sm"
            variant={kind === id ? 'default' : 'outline'}
            onClick={() => setKind(id)}
          >
            {label}
          </Button>
        ))}
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setLastUpdate(ORIGEM_KEY, new Date())}
        >
          Registrar carga
        </Button>
      </div>
      <DataTable
        tableId="pg-origem"
        columns={clienteColumns}
        data={clientes}
        dataSource={
          kind === 'other'
            ? { kind, lastUpdatedKey: ORIGEM_KEY, label: 'Carga manual' }
            : { kind, lastUpdatedKey: ORIGEM_KEY }
        }
      />
    </Section>
  )
}

function openNovoCliente() {
  const id = 'novo-cliente'
  openFormModal({
    id,
    title: 'Novo cliente',
    description: 'Casca de formulário no modal. Select entra no próximo ciclo.',
    size: 'md',
    content: <NovoClienteForm onDone={() => closeFormModal(id)} />,
  })
}

export function TabelaPage() {
  const [rows, setRows] = useState<Cliente[]>(clientes)
  const [loadingRefresh, setLoadingRefresh] = useState(false)
  const [modoEstado, setModoEstado] = useState<'dados' | 'vazio' | 'erro' | 'carregando'>('dados')

  const refreshAction: ToolbarAction = {
    id: 'refresh',
    label: 'Recarregar',
    icon: RefreshCw,
    onClick: async () => {
      setLoadingRefresh(true)
      await sleep(700)
      setRows([...clientes])
      setLoadingRefresh(false)
      toast.success('Lista atualizada')
    },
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

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 pb-8">
      <div>
        <h1 className="font-heading text-title font-medium">Galeria de tabelas</h1>
        <p className="text-body text-muted-foreground">
          Variações padronizadas da DataTable. A tabela não busca dado; os botões só disparam callbacks.
        </p>
      </div>

      <OrigemSection />

      <Section title="Básica" description="Colunas, filtro, ordenação e ações de linha.">
        <DataTable tableId="pg-basica" columns={clienteColumns} data={clientes} />
      </Section>

      <Section title="Com refresh" description="toolbarActions com Recarregar (ícone + tooltip).">
        <DataTable
          tableId="pg-refresh"
          columns={clienteColumns}
          data={rows}
          isLoading={loadingRefresh}
          toolbarActions={[refreshAction]}
        />
      </Section>

      <Section
        title="Com dependências"
        description="Dropdown Dependências + Recarregar todas quando há mais de um item."
      >
        <DataTable
          tableId="pg-deps"
          columns={clienteColumns}
          data={clientes}
          dependencies={dependencies}
          toolbarActions={[refreshAction]}
        />
      </Section>

      <Section
        title="Com extras"
        description="Novo (abre form modal), Exportar fake e Recarregar."
      >
        <DataTable
          tableId="pg-extras"
          columns={clienteColumns}
          data={clientes}
          toolbarActions={[
            {
              id: 'novo',
              label: 'Novo',
              icon: Plus,
              variant: 'default',
              onClick: openNovoCliente,
            },
            {
              id: 'exportar',
              label: 'Exportar',
              icon: Download,
              onClick: () => toast.info('Exportação simulada'),
            },
            refreshAction,
          ]}
        />
      </Section>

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
        />
      </Section>

      <Section title="Seleção" description="Checkbox de linha. Densidade e grade vêm de Preferências.">
        <DataTable
          tableId="pg-selecao"
          columns={clienteColumns}
          data={clientes}
          enableSelection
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
