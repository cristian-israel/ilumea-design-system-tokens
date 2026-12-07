import {
  SystemAnnouncementsPanel,
  SystemBroadcastController,
  type SystemBroadcastModalItem,
} from '@cristian-israel/ilumea_app_kit'
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Label, Switch } from '@cristian-israel/ilumea_ui'
import { useState } from 'react'

import {
  PLAYGROUND_ANNOUNCEMENT_TARGETS,
  closePlaygroundAnnouncement,
  createPlaygroundAnnouncement,
  deletePlaygroundAnnouncement,
  useSystemBroadcastMock,
} from '../mocks/system-broadcast'

export function ComunicadosPage() {
  const { announcements } = useSystemBroadcastMock()
  const [restOnly, setRestOnly] = useState(false)
  const [pendingModals, setPendingModals] = useState<SystemBroadcastModalItem[]>([])
  const [forceReloadAt, setForceReloadAt] = useState<string | null>(null)

  const enqueueModal = () => {
    const source = announcements[0]
    const id = crypto.randomUUID()
    const item: SystemBroadcastModalItem = source
      ? {
          kind: 'announcement',
          id,
          announcement: { ...source, id, title: `${source.title} (simulado)` },
        }
      : {
          kind: 'announcement',
          id,
          announcement: {
            id,
            title: 'Comunicado simulado',
            message: 'Este modal veio da fila local do playground.',
            severity: 'info',
            deliveryMode: 'persistent',
            isActive: true,
            createdAt: new Date().toISOString(),
            authorName: 'Playground',
          },
        }
    setPendingModals((current) => [...current, item])
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 pb-6">
      <SystemBroadcastController
        forceReloadAt={forceReloadAt}
        pendingModals={pendingModals}
        onAcknowledge={(item) => {
          setPendingModals((current) => current.filter((entry) => entry.id !== item.id))
        }}
      />

      <div className="flex items-center gap-3">
        <Switch id="playground-rest-only" checked={restOnly} onCheckedChange={setRestOnly} />
        <Label htmlFor="playground-rest-only">Projeto sem socket</Label>
      </div>

      <SystemAnnouncementsPanel
        className="min-h-0 flex-1"
        fillHeight
        supportsInstantOnly={!restOnly}
        items={announcements}
        targetOptions={[...PLAYGROUND_ANNOUNCEMENT_TARGETS]}
        onRefresh={async () => {
          await new Promise((resolve) => setTimeout(resolve, 200))
        }}
        onCreate={createPlaygroundAnnouncement}
        onClose={closePlaygroundAnnouncement}
        onDelete={deletePlaygroundAnnouncement}
      />

      <Card>
        <CardHeader>
          <CardTitle>Fila</CardTitle>
          <CardDescription>
            Simula o que o host recebe no boot ou pelo socket. O controlador abre um modal por vez.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={enqueueModal}>
            Simular modal pendente
          </Button>
          <Button type="button" variant="outline" onClick={() => setForceReloadAt(new Date().toISOString())}>
            Simular reload desta aba
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
