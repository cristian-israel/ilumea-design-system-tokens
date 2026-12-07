import { Badge, Button, useUIStore } from '@cristian-israel/ilumea_ui'

import type { SystemReleaseNoteItem } from './types'

const RELEASE_NOTE_MODAL_PREFIX = 'system-release-note'

export type OpenReleaseNoteModalOptions = {
  modalId?: string
  /** Quando informado, o botão principal confirma a leitura e o dismiss também. */
  onAcknowledge?: () => void
  /** Adia a abertura para o próximo tick, para o menu da linha não engolir o modal. Padrão true. */
  defer?: boolean
}

function formatWhen(value?: string | null) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleString('pt-BR')
}

function ReleaseNoteBody({
  note,
  onAcknowledge,
  onClose,
}: {
  note: SystemReleaseNoteItem
  onAcknowledge?: () => void
  onClose: () => void
}) {
  const published = formatWhen(note.publishedAt)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{note.version}</Badge>
        {published ? <span className="text-caption text-muted-foreground">{published}</span> : null}
        {note.authorName ? (
          <span className="text-caption text-muted-foreground">{note.authorName}</span>
        ) : null}
      </div>
      {note.summary ? <p className="text-body text-foreground">{note.summary}</p> : null}
      {note.highlights.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {note.highlights.map((highlight, index) => (
            <li key={`${highlight}-${index}`} className="text-body text-foreground">
              {highlight}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex justify-end">
        <Button type="button" onClick={onAcknowledge ?? onClose}>
          {onAcknowledge ? 'Entendi' : 'Fechar'}
        </Button>
      </div>
    </div>
  )
}

export function openReleaseNoteModal(
  note: SystemReleaseNoteItem,
  options?: OpenReleaseNoteModalOptions,
): () => void {
  const id = options?.modalId ?? `${RELEASE_NOTE_MODAL_PREFIX}-${note.id}`
  let settled = false

  const acknowledge = () => {
    if (settled) return
    settled = true
    options?.onAcknowledge?.()
    useUIStore.getState().closeModal(id)
  }

  const open = () => {
    useUIStore.getState().openModal({
      id,
      title: note.title,
      size: 'md',
      onClose: () => {
        if (!options?.onAcknowledge || settled) return
        settled = true
        options.onAcknowledge()
      },
      content: (
        <ReleaseNoteBody
          note={note}
          onAcknowledge={options?.onAcknowledge ? acknowledge : undefined}
          onClose={() => useUIStore.getState().closeModal(id)}
        />
      ),
    })
  }

  if (options?.defer === false) {
    open()
    return () => undefined
  }

  const timer = window.setTimeout(open, 0)
  return () => window.clearTimeout(timer)
}
