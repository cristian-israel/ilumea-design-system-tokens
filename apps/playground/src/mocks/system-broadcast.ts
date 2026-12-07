import { useSyncExternalStore } from 'react'

import type {
  CreateSystemAnnouncementInput,
  CreateSystemReleaseNoteInput,
  SystemAnnouncementItem,
  SystemReleaseNoteItem,
} from '@cristian-israel/ilumea_app_kit'

export const PLAYGROUND_ANNOUNCEMENT_TARGETS = [
  { value: 'web', label: 'Web' },
  { value: 'web-external', label: 'App externo' },
] as const

type Snapshot = {
  notes: SystemReleaseNoteItem[]
  announcements: SystemAnnouncementItem[]
}

let notes: SystemReleaseNoteItem[] = [
  {
    id: 'note-2',
    version: '2.4.0',
    title: 'Fila de comunicados',
    summary: 'Avisos passam a abrir um modal por vez, e o reload deixa de derrubar a aba que disparou.',
    highlights: ['Modal de novidades', 'Reload por aba', 'Histórico na tela de atualização'],
    publishedAt: '2026-12-06T12:00:00.000Z',
    authorName: 'Ilumea',
    notifyUsersModal: true,
  },
  {
    id: 'note-1',
    version: '2.3.1',
    title: 'Ajustes de tabela',
    summary: null,
    highlights: ['Densidade compacta', 'Larguras estáveis ao paginar'],
    publishedAt: '2026-11-20T12:00:00.000Z',
    authorName: 'Ilumea',
    notifyUsersModal: false,
  },
]

let announcements: SystemAnnouncementItem[] = [
  {
    id: 'ann-1',
    title: 'Manutenção no sábado',
    message: 'O painel fica indisponível das 22h às 23h para publicar a versão 2.4.',
    severity: 'warning',
    deliveryMode: 'persistent',
    targets: ['web', 'web-external'],
    isActive: true,
    expiresAt: '2026-12-20T23:00:00.000Z',
    seenCount: 3,
    createdAt: '2026-12-05T18:00:00.000Z',
    authorName: 'Ilumea',
  },
]

let snapshot: Snapshot = { notes, announcements }
const listeners = new Set<() => void>()

function emit() {
  notes = notes.slice()
  announcements = announcements.slice()
  snapshot = { notes, announcements }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return snapshot
}

export function useSystemBroadcastMock() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

function expiresFrom(minutes?: number | null) {
  if (minutes == null) return null
  return new Date(Date.now() + minutes * 60_000).toISOString()
}

export async function createPlaygroundReleaseNote(input: CreateSystemReleaseNoteInput) {
  notes = [
    {
      id: crypto.randomUUID(),
      version: input.version,
      title: input.title,
      summary: input.summary ?? null,
      highlights: input.highlights,
      publishedAt: new Date().toISOString(),
      authorName: 'Você',
      notifyUsersModal: input.notifyUsersModal,
    },
    ...notes,
  ]
  emit()
}

export async function deletePlaygroundReleaseNote(item: SystemReleaseNoteItem) {
  notes = notes.filter((note) => note.id !== item.id)
  emit()
}

export async function createPlaygroundAnnouncement(input: CreateSystemAnnouncementInput) {
  announcements = [
    {
      id: crypto.randomUUID(),
      title: input.title,
      message: input.message,
      severity: input.severity,
      deliveryMode: input.deliveryMode,
      targets: input.targets,
      isActive: input.deliveryMode === 'persistent',
      expiresAt: input.deliveryMode === 'persistent' ? expiresFrom(input.durationMinutes) : null,
      seenCount: 0,
      createdAt: new Date().toISOString(),
      authorName: 'Você',
    },
    ...announcements,
  ]
  emit()
}

export async function closePlaygroundAnnouncement(item: SystemAnnouncementItem) {
  announcements = announcements.map((current) =>
    current.id === item.id
      ? { ...current, isActive: false, expiresAt: new Date().toISOString() }
      : current,
  )
  emit()
}

export async function deletePlaygroundAnnouncement(item: SystemAnnouncementItem) {
  announcements = announcements.filter((current) => current.id !== item.id)
  emit()
}
