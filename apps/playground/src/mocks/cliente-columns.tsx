import type { ColumnConfig } from '@ilumea/app-kit'
import { Badge, toast } from '@ilumea/ui'

import { type Cliente } from './clientes'

export const clienteColumns: ColumnConfig<Cliente>[] = [
  { accessorKey: 'nome', title: 'Nome', type: 'string' },
  { accessorKey: 'cidade', title: 'Cidade', type: 'string' },
  {
    accessorKey: 'status',
    title: 'Status',
    type: 'select',
    onRenderCell: (value) => {
      const status = String(value)
      const variant = status === 'ativo' ? 'success' : status === 'pendente' ? 'warning' : 'destructive'
      return <Badge variant={variant}>{status}</Badge>
    },
  },
  {
    accessorKey: '_acoes',
    title: 'Ações',
    type: 'action',
    actions: [
      { title: 'Ver', onClick: (row) => toast.info(row.nome) },
      { title: 'Arquivar', onClick: (row) => toast.warning(row.nome) },
    ],
  },
]
