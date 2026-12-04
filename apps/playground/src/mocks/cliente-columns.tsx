import type { ColumnConfig } from '@cristian-israel/ilumea_app_kit'
import { Badge, toast } from '@cristian-israel/ilumea_ui'

import { type Cliente } from './clientes'

const statusOptions = [
  { label: 'Ativo', value: 'ativo' },
  { label: 'Pendente', value: 'pendente' },
  { label: 'Bloqueado', value: 'bloqueado' },
]

const tagOptions = [
  { label: 'VIP', value: 'vip' },
  { label: 'Construção', value: 'construção' },
  { label: 'Novo', value: 'novo' },
  { label: 'Varejo', value: 'varejo' },
  { label: 'Inadimplente', value: 'inadimplente' },
  { label: 'Recorrente', value: 'recorrente' },
]

const segmentoOptions = [
  { label: 'B2B', value: 'B2B' },
  { label: 'B2C', value: 'B2C' },
  { label: 'Obras', value: 'Obras' },
  { label: 'Serviços', value: 'Serviços' },
  { label: 'Varejo', value: 'Varejo' },
]

const cidadeOptions = [
  { label: 'Florianópolis', value: 'Florianópolis' },
  { label: 'Joinville', value: 'Joinville' },
  { label: 'Blumenau', value: 'Blumenau' },
  { label: 'Chapecó', value: 'Chapecó' },
]

export const clienteColumns: ColumnConfig<Cliente>[] = [
  { accessorKey: 'nome', title: 'Nome', type: 'string' },
  {
    accessorKey: 'cidade',
    title: 'Cidade',
    type: 'string',
    filterOptions: cidadeOptions,
  },
  {
    accessorKey: 'status',
    title: 'Status',
    type: 'select',
    filterOptions: statusOptions,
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
  {
    accessorKey: 'tags',
    title: 'Tags',
    type: 'arrayString',
    filterOptions: tagOptions,
  },
  { accessorKey: 'notas', title: 'Notas', type: 'arrayNumber' },
  {
    accessorKey: 'segmentos',
    title: 'Segmentos',
    type: 'multiSelect',
    filterOptions: segmentoOptions,
  },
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
