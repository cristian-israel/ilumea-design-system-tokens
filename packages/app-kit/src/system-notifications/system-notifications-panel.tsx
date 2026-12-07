import { useMemo } from 'react'

import { DataTable } from '../data-table/data-table'
import type { ColumnConfig, RowAction } from '../data-table/types'
import { ListPageShell } from '../interfaces/list-page-shell'
import { openSystemNotificationFormModal } from './notification-form-modal'
import type { SystemNotificationItem, SystemNotificationsPanelProps } from './types'

function formatWhen(value?: string | null) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('pt-BR')
}

function audienceCaption(item: Pick<SystemNotificationItem, 'cargoIds' | 'setorIds' | 'userIds'>) {
  const parts: string[] = []
  if (item.cargoIds?.length) parts.push(`Cargos ${item.cargoIds.join(', ')}`)
  if (item.setorIds?.length) parts.push(`Setores ${item.setorIds.join(', ')}`)
  if (item.userIds?.length) parts.push(`Usuários ${item.userIds.join(', ')}`)
  return parts.length > 0 ? parts.join(' · ') : ''
}

export function SystemNotificationsPanel({
  title = 'Notificações',
  description = 'Avisos que entram no sino. Sem cargo, setor ou usuário, todo mundo recebe.',
  className,
  items,
  isLoading,
  audience = false,
  permissions,
  fillHeight = true,
  createHref,
  onRefresh,
  onCreate,
  onDelete,
}: SystemNotificationsPanelProps) {
  const columns = useMemo<ColumnConfig<SystemNotificationItem>[]>(() => {
    const actions: RowAction<SystemNotificationItem>[] = []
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
      { accessorKey: 'message', title: 'Mensagem', type: 'string' },
      ...(audience
        ? ([
            {
              accessorKey: 'cargoIds',
              title: 'Público',
              type: 'string',
              disableFilter: true,
              onRenderCell: (_value, row) => audienceCaption(row) || 'Todos',
            },
          ] as ColumnConfig<SystemNotificationItem>[])
        : []),
      { accessorKey: 'recipientCount', title: 'Destinatários', type: 'number' },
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
  }, [audience, onDelete, permissions?.delete])

  return (
    <ListPageShell title={title} description={description} className={className}>
      <DataTable
        tableId="ilumea-system-notifications"
        columns={columns}
        data={items}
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
                        openSystemNotificationFormModal({
                          audience,
                          onSubmit: onCreate!,
                        }),
                    }),
              }
            : undefined
        }
        emptyState="Nenhuma notificação nesta lista."
      />
    </ListPageShell>
  )
}
