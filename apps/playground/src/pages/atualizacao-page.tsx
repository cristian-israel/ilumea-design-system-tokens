import {
  SystemUpdatePanel,
  markSystemForceReloadHandled,
  openSystemAnnouncementFormModal,
  type SystemSessionsSummary,
} from '@cristian-israel/ilumea_app_kit'
import { Button } from '@cristian-israel/ilumea_ui'
import { useState } from 'react'

import {
  PLAYGROUND_ANNOUNCEMENT_TARGETS,
  createPlaygroundAnnouncement,
  createPlaygroundReleaseNote,
  deletePlaygroundReleaseNote,
  useSystemBroadcastMock,
} from '../mocks/system-broadcast'

type Profile = 'user' | 'static' | 'rest' | 'full'

const profiles: { id: Profile; label: string }[] = [
  { id: 'user', label: 'Usuário' },
  { id: 'static', label: 'Estático' },
  { id: 'rest', label: 'REST' },
  { id: 'full', label: 'Completo' },
]

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function AtualizacaoPage() {
  const { notes } = useSystemBroadcastMock()
  const [profile, setProfile] = useState<Profile>('user')
  const [sessions, setSessions] = useState<SystemSessionsSummary | null>(null)
  const [loadingSessions, setLoadingSessions] = useState(false)
  const [refreshingNotes, setRefreshingNotes] = useState(false)

  const consultSessions = async () => {
    setLoadingSessions(true)
    await wait(280)
    setSessions({ totalSessions: 4, uniqueUsers: 3 })
    setLoadingSessions(false)
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 pb-6">
      <div className="flex flex-wrap gap-2">
        {profiles.map((item) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={profile === item.id ? 'default' : 'outline'}
            aria-pressed={profile === item.id}
            onClick={() => setProfile(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <SystemUpdatePanel
        audience={profile === 'user' ? 'user' : 'operator'}
        description={
          profile === 'user'
            ? undefined
            : profile === 'static'
              ? 'Front sem backend: só a build desta sessão e as notas já publicadas.'
              : profile === 'rest'
                ? 'Projeto com API, sem socket: reload e notas graváveis, sem card de sessões.'
                : 'Projeto com API e socket: sessões, reload e notas graváveis.'
        }
        sessions={
          profile === 'full'
            ? {
                summary: sessions,
                isLoading: loadingSessions,
                onConsult: consultSessions,
              }
            : null
        }
        forceReload={
          profile === 'static'
            ? null
            : {
                includeCurrentTabDefault: false,
                onTrigger: async ({ includeCurrentTab }) => {
                  await wait(200)
                  const triggeredAt = new Date().toISOString()
                  if (!includeCurrentTab) markSystemForceReloadHandled(triggeredAt)
                  return { notifiedSessions: 3, uniqueUsers: 2, triggeredAt }
                },
                onQuickAnnouncement: () =>
                  openSystemAnnouncementFormModal({
                    supportsInstantOnly: profile === 'full',
                    targetOptions: [...PLAYGROUND_ANNOUNCEMENT_TARGETS],
                    onSubmit: createPlaygroundAnnouncement,
                  }),
              }
        }
        releaseNotes={{
          items: notes,
          isLoading: refreshingNotes,
          onRefresh: async () => {
            setRefreshingNotes(true)
            await wait(200)
            setRefreshingNotes(false)
          },
          onCreate: profile === 'static' ? undefined : createPlaygroundReleaseNote,
          onDelete: profile === 'static' ? undefined : deletePlaygroundReleaseNote,
        }}
      />
    </div>
  )
}
