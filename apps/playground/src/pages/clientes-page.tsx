import {
  closeFormModal,
  createResourcePaths,
  DataTable,
  FormModalLayout,
  FormPageShell,
  ListPageShell,
  openFormModal,
  ResourceRoutes,
  setLastUpdate,
  RouteOverlayGate,
  type ToolbarAction,
} from '@ilumea/app-kit'
import { Button, iconClassName, Input, Label, toast } from '@ilumea/ui'
import { FilePlus, Plus, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { clienteColumns } from '../mocks/cliente-columns'
import { clientes, type Cliente } from '../mocks/clientes'

const LIST = '/clientes'
const paths = createResourcePaths(LIST)
const MODAL_NOVO = 'clientes-novo'
const MODAL_AVULSO = 'clientes-avulso'

function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function ClienteFormFields({
  nome,
  cidade,
  onNome,
  onCidade,
}: {
  nome: string
  cidade: string
  onNome: (value: string) => void
  onCidade: (value: string) => void
}) {
  return (
    <>
      <div className="grid gap-1.5">
        <Label htmlFor="cli-nome">Nome</Label>
        <Input id="cli-nome" value={nome} onChange={(event) => onNome(event.target.value)} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="cli-cidade">Cidade</Label>
        <Input id="cli-cidade" value={cidade} onChange={(event) => onCidade(event.target.value)} />
      </div>
    </>
  )
}

function NovoClienteModalForm({ onClose }: { onClose: () => void }) {
  const [nome, setNome] = useState('')
  const [cidade, setCidade] = useState('')
  const [busy, setBusy] = useState(false)

  return (
    <FormModalLayout
      busy={busy}
      onCancel={onClose}
      onSubmit={async () => {
        if (!nome.trim()) {
          toast.warning('Informe o nome')
          return
        }
        setBusy(true)
        await sleep(500)
        setBusy(false)
        toast.success('Cliente criado', { description: nome })
        onClose()
      }}
    >
      <ClienteFormFields nome={nome} cidade={cidade} onNome={setNome} onCidade={setCidade} />
    </FormModalLayout>
  )
}

function NovoClienteModalRoute() {
  return (
    <RouteOverlayGate
      id={MODAL_NOVO}
      listPath={paths.list}
      title="Novo cliente"
      description="Sub-rota /novo → modal (deep link)."
      content={(close) => <NovoClienteModalForm onClose={close} />}
    />
  )
}

function NovoClientePaginaRoute() {
  const [nome, setNome] = useState('')
  const [cidade, setCidade] = useState('')
  const [busy, setBusy] = useState(false)

  return (
    <FormPageShell
      title="Novo cliente (página)"
      description="Sub-rota /novo-pagina → FormPageShell."
      listPath={paths.list}
      footer={
        <>
          <Button type="button" variant="outline" asChild>
            <Link to={paths.list}>Cancelar</Link>
          </Button>
          <Button
            type="button"
            disabled={busy}
            onClick={async () => {
              if (!nome.trim()) {
                toast.warning('Informe o nome')
                return
              }
              setBusy(true)
              await sleep(500)
              setBusy(false)
              toast.success('Salvo na página', { description: nome })
            }}
          >
            {busy ? 'Salvando…' : 'Salvar'}
          </Button>
        </>
      }
    >
      <ClienteFormFields nome={nome} cidade={cidade} onNome={setNome} onCidade={setCidade} />
    </FormPageShell>
  )
}

function ModalAvulsoForm() {
  const [nome, setNome] = useState('')
  const [cidade, setCidade] = useState('')
  const [busy, setBusy] = useState(false)

  return (
    <FormModalLayout
      busy={busy}
      onCancel={() => closeFormModal(MODAL_AVULSO)}
      onSubmit={async () => {
        if (!nome.trim()) {
          toast.warning('Informe o nome')
          return
        }
        setBusy(true)
        await sleep(400)
        setBusy(false)
        toast.success('Modal avulso', { description: nome })
        closeFormModal(MODAL_AVULSO)
      }}
    >
      <p className="text-caption text-muted-foreground">Sem mudança de URL — só o manager.</p>
      <ClienteFormFields nome={nome} cidade={cidade} onNome={setNome} onCidade={setCidade} />
    </FormModalLayout>
  )
}

function openAvulsoModal() {
  openFormModal({
    id: MODAL_AVULSO,
    title: 'Modal sem rota',
    description: 'openFormModal direto.',
    content: <ModalAvulsoForm />,
  })
}

function ClientesList() {
  const [rows, setRows] = useState<Cliente[]>(clientes)

  const toolbarActions: ToolbarAction[] = [
    {
      id: 'novo',
      label: 'Novo',
      icon: Plus,
      variant: 'default',
      href: paths.novo,
    },
    {
      id: 'refresh',
      label: 'Recarregar',
      icon: RefreshCw,
      onClick: () => {
        setRows([...clientes])
        setLastUpdate('pg-clientes-resource', new Date())
        toast.success('Lista atualizada')
      },
    },
  ]

  return (
    <ListPageShell
      title="Clientes"
      description="Demo das interfaces: modal por rota, página por rota e modal só no manager."
      actions={
        <>
          <Button type="button" size="sm" variant="outline" asChild>
            <Link to={`${paths.list}/novo-pagina`}>
              <FilePlus className={iconClassName.sm} aria-hidden />
              Novo (página)
            </Link>
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={openAvulsoModal}>
            Modal avulso
          </Button>
        </>
      }
    >
      <DataTable
        tableId="pg-clientes-resource"
        columns={clienteColumns}
        data={rows}
        toolbarActions={toolbarActions}
        origem={{ tipo: 'consulta', lastUpdatedKey: 'pg-clientes-resource' }}
      />
    </ListPageShell>
  )
}

export function ClientesPage() {
  return (
    <ResourceRoutes
      list={<ClientesList />}
      pagePaths={['novo-pagina']}
      subRoutes={[
        { path: 'novo', element: <NovoClienteModalRoute /> },
        { path: 'novo-pagina', element: <NovoClientePaginaRoute /> },
      ]}
    />
  )
}
