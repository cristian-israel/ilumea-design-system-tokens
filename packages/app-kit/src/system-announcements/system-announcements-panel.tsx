import { Badge } from '@cristian-israel/ilumea_ui'
import { useMemo } from 'react'

import { DataTable } from '../data-table/data-table'
import type { ColumnConfig, RowAction } from '../data-table/types'
import { ListPageShell } from '../interfaces/list-page-shell'
import { openSystemAnnouncementFormModal } from './announcement-form-modal'
import { openSystemAnnouncementModal } from './announcement-modal'
import { isAnnouncementVigente, type SystemAnnouncementItem, type SystemAnnouncementsPanelProps } from './types'

const SEVERITY_LABEL = {
  info: 'Informativo',
  warning: 'Aviso / Manutenção',
  destructive: 'Urgente',
} as const

const DELIVERY_LABEL = {
  instant: 'Instantâneo',
  persistent: 'Vigência',
} as const

function formatWhen(value?: string | null) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('pt-BR')
}

function audienceCaption(item: Pick<SystemAnnouncementItem, 'cargoIds' | 'setorIds' | 'userIds'>) {
  const parts: string[] = []
  if (item.cargoIds?.length) parts.push(`Cargos ${item.cargoIds.join(', ')}`)
  if (item.setorIds?.length) parts.push(`Setores ${item.setorIds.join(', ')}`)
  if (item.userIds?.length) parts.push(`Usuários ${item.userIds.join(', ')}`)
  return parts.length > 0 ? parts.join(' · ') : ''
}

export function SystemAnnouncementsPanel({
  title = 'Comunicados',
  description = 'Avisos para quem está online agora ou para quem abrir o sistema dentro da vigência.',
  className,
  items,
  isLoading,
  supportsInstantOnly = true,
  targetOptions,
  audience = false,
  permissions,
  fillHeight = true,
  createHref,
  onRefresh,
  onCreate,
  onClose,
  onDelete,
}: SystemAnnouncementsPanelProps) {
  const targetLabel = useMemo(() => {
    const map = new Map((targetOptions ?? []).map((option) => [option.value, option.label]))
    return (value: string) => map.get(value) ?? value
  }, [targetOptions])

  const rows = useMemo(
    () => items.map((item) => ({ ...item, isActive: isAnnouncementVigente(item) })),
    [items],
  )

  const columns = useMemo<ColumnConfig<SystemAnnouncementItem>[]>(() => {
    const actions: RowAction<SystemAnnouncementItem>[] = [
      {
        title: 'Ver prévia',
        onClick: (row) => openSystemAnnouncementModal(row),
      },
    ]
    if (onClose) {
      actions.push({
        title: 'Encerrar vigência',
        permission: permissions?.close,
        hidden: (row) => !isAnnouncementVigente(row),
        onClick: (row) => {
          void onClose(row)
        },
      })
    }
    if (onDelete) {
      actions.push({
        title: 'Excluir',
        permission: permissions?.delete,
        onClick: (row) => {
          void onDelete(row)
        },
      })
    }

    return [
      { accessorKey: 'title', title: 'Título', type: 'string' },
      {
        accessorKey: 'severity',
        title: 'Severidade',
        type: 'select',
        filterOptions: [
          { value: 'info', label: SEVERITY_LABEL.info },
          { value: 'warning', label: SEVERITY_LABEL.warning },
          { value: 'destructive', label: SEVERITY_LABEL.destructive },
        ],
        onRenderCell: (value) => {
          const severity = value === 'warning' || value === 'destructive' || value === 'info' ? value : 'info'
          return <Badge variant={severity}>{SEVERITY_LABEL[severity]}</Badge>
        },
      },
      {
        accessorKey: 'deliveryMode',
        title: 'Entrega',
        type: 'select',
        filterOptions: [
          { value: 'instant', label: DELIVERY_LABEL.instant },
          { value: 'persistent', label: DELIVERY_LABEL.persistent },
        ],
        onRenderCell: (value) => (value === 'persistent' ? DELIVERY_LABEL.persistent : DELIVERY_LABEL.instant),
      },
      {
        accessorKey: 'targets',
        title: 'Alvos',
        type: 'arrayString',
        disableFilter: !targetOptions?.length,
        onRenderCell: (value) => {
          const targets = Array.isArray(value) ? value.map(String) : []
          if (targets.length === 0) return 'Todos'
          return targets.map((target) => targetLabel(target)).join(', ')
        },
      },
      ...(audience
        ? ([
            {
              accessorKey: 'cargoIds',
              title: 'Público',
              type: 'string',
              disableFilter: true,
              onRenderCell: (_value, row) => audienceCaption(row) || '—',
            },
          ] as ColumnConfig<SystemAnnouncementItem>[])
        : []),
      { accessorKey: 'isActive', title: 'Vigente', type: 'boolean' },
      {
        accessorKey: 'expiresAt',
        title: 'Expira em',
        type: 'string',
        onRenderCell: (value) => formatWhen(typeof value === 'string' ? value : null),
      },
      { accessorKey: 'seenCount', title: 'Vistos', type: 'number' },
      {
        accessorKey: 'createdAt',
        title: 'Criado em',
        type: 'string',
        onRenderCell: (value) => formatWhen(typeof value === 'string' ? value : null),
      },
      { accessorKey: 'authorName', title: 'Autor', type: 'string' },
      {
        accessorKey: '_acoes',
        title: 'Ações',
        type: 'action',
        actions,
      },
    ]
  }, [
    audience,
    onClose,
    onDelete,
    permissions?.close,
    permissions?.delete,
    targetLabel,
    targetOptions?.length,
  ])

  return (
    <ListPageShell title={title} description={description} className={className}>
      <DataTable
        tableId="ilumea-system-announcements"
        columns={columns}
        data={rows}
        isLoading={isLoading}
        preencherAltura={fillHeight}
        idKey="id"
        origem={{ tipo: 'personalizado', texto: 'A lista é informada pela aplicação.' }}
        reload={onRefresh ? { onClick: () => void onRefresh() } : undefined}
        novo={
          createHref || onCreate
            ? {
                label: 'Novo',
                permission: permissions?.create,
                ...(createHref
                  ? { href: createHref }
                  : {
                      onClick: () =>
                        openSystemAnnouncementFormModal({
                          supportsInstantOnly,
                          targetOptions,
                          audience,
                          onSubmit: onCreate!,
                        }),
                    }),
              }
            : undefined
        }
        emptyState="Nenhum comunicado nesta lista."
      />
    </ListPageShell>
  )
}
