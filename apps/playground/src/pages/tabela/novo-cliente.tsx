import { closeFormModal, FormModalLayout, openFormModal } from '@cristian-israel/ilumea_app_kit'
import { Input, Label, toast } from '@cristian-israel/ilumea_ui'
import { useState } from 'react'

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function NovoClienteForm({ onDone }: { onDone: () => void }) {
  const [nome, setNome] = useState('')
  const [cidade, setCidade] = useState('')
  const [busy, setBusy] = useState(false)

  return (
    <FormModalLayout
      actions={{
        busy,
        mode: 'create',
        showClear: false,
        onCancel: onDone,
        onSubmit: async () => {
          if (!nome.trim()) {
            toast.warning('Informe o nome')
            return
          }
          setBusy(true)
          await sleep(600)
          setBusy(false)
          toast.success('Cliente criado', { description: nome })
          onDone()
        },
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="cliente-nome">Nome</Label>
        <Input id="cliente-nome" value={nome} onChange={(event) => setNome(event.target.value)} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="cliente-cidade">Cidade</Label>
        <Input
          id="cliente-cidade"
          value={cidade}
          onChange={(event) => setCidade(event.target.value)}
        />
      </div>
    </FormModalLayout>
  )
}

export function openNovoCliente() {
  const id = 'novo-cliente'
  openFormModal({
    id,
    title: 'Novo cliente',
    description: 'Casca de formulário no modal.',
    size: 'md',
    content: <NovoClienteForm onDone={() => closeFormModal(id)} />,
  })
}
