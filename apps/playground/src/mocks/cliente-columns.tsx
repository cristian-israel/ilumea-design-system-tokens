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
  { accessorKey: 'score', title: 'Score', type: 'number' },
  { accessorKey: 'limite', title: 'Limite', type: 'currency' },
  { accessorKey: 'desde', title: 'Cliente desde', type: 'date' },
  { accessorKey: 'ultimaVisita', title: 'Última visita', type: 'dateTime' },
  { accessorKey: 'atualizadoEm', title: 'Atualizado em', type: 'dateTimeSecond' },
  { accessorKey: 'ativo', title: 'Ativo', type: 'boolean' },
  { accessorKey: 'tags', title: 'Tags', type: 'arrayString' },
  { accessorKey: 'notas', title: 'Notas', type: 'arrayNumber' },
  { accessorKey: 'segmentos', title: 'Segmentos', type: 'multiSelect' },
  { accessorKey: 'meta', title: 'Meta', type: 'record' },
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
