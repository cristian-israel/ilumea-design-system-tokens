import {
  SystemNotificationsPanel,
  type CreateSystemNotificationInput,
  type SystemNotificationItem,
} from '@cristian-israel/ilumea_app_kit'
import { useState } from 'react'

const seed: SystemNotificationItem[] = [
  {
    id: 'n1',
    title: 'Exportação pronta',
    message: 'O relatório de cobrança está disponível no sino.',
    createdAt: new Date().toISOString(),
    authorName: 'Playground',
    recipientCount: 12,
    cargoIds: [],
    setorIds: [],
    userIds: [],
  },
]

export function NotificacoesPage() {
  const [items, setItems] = useState(seed)

  return (
    <SystemNotificationsPanel
      fillHeight={false}
      audience
      items={items}
      onRefresh={async () => {
        await new Promise((resolve) => setTimeout(resolve, 200))
      }}
      onCreate={async (input: CreateSystemNotificationInput) => {
        setItems((current) => [
          {
            id: crypto.randomUUID(),
            title: input.title,
            message: input.message,
            createdAt: new Date().toISOString(),
            authorName: 'Playground',
            recipientCount: 1,
            cargoIds: input.cargoIds,
            setorIds: input.setorIds,
            userIds: input.userIds,
          },
          ...current,
        ])
      }}
      onDelete={async (item) => {
        setItems((current) => current.filter((entry) => entry.id !== item.id))
      }}
    />
  )
}
