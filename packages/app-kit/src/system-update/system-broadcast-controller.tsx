import { useUIStore } from '@cristian-israel/ilumea_ui'
import { useEffect, useRef, useState } from 'react'

import { openSystemAnnouncementModal } from '../system-announcements/announcement-modal'
import type { SystemAnnouncementItem } from '../system-announcements/types'
import { openReleaseNoteModal } from './release-note-modal'
import type { SystemReleaseNoteItem } from './types'

const FORCE_RELOAD_STORAGE_PREFIX = 'ilumea:system-force-reload:'

/** Momento em que este módulo carregou. Comparado com `forceReloadAt` do host. */
export const APP_BOOTED_AT = new Date().toISOString()

export type SystemBroadcastModalItem =
  | { kind: 'announcement'; id: string; announcement: SystemAnnouncementItem }
  | { kind: 'release-note'; id: string; note: SystemReleaseNoteItem }

export type SystemBroadcastControllerProps = {
  forceReloadAt?: string | null
  pendingModals?: SystemBroadcastModalItem[]
  onAcknowledge?: (item: SystemBroadcastModalItem) => void | Promise<void>
}

function storageKey(triggeredAt: string) {
  return `${FORCE_RELOAD_STORAGE_PREFIX}${triggeredAt}`
}

export function markSystemForceReloadHandled(triggeredAt: string) {
  if (!triggeredAt) return
  try {
    sessionStorage.setItem(storageKey(triggeredAt), '1')
  } catch {
    // sessionStorage indisponível: o reload desta aba não fica marcado.
  }
}

function isForceReloadHandled(triggeredAt: string) {
  try {
    return sessionStorage.getItem(storageKey(triggeredAt)) === '1'
  } catch {
    return false
  }
}

function modalKey(item: SystemBroadcastModalItem) {
  return `${item.kind}:${item.id}`
}

export function SystemBroadcastController({
  forceReloadAt,
  pendingModals,
  onAcknowledge,
}: SystemBroadcastControllerProps) {
  const [acked, setAcked] = useState<ReadonlySet<string>>(() => new Set())
  const current = (pendingModals ?? []).find((item) => !acked.has(modalKey(item))) ?? null
  const currentKey = current ? modalKey(current) : ''
  const currentRef = useRef(current)
  const onAcknowledgeRef = useRef(onAcknowledge)
  currentRef.current = current
  onAcknowledgeRef.current = onAcknowledge

  useEffect(() => {
    if (!forceReloadAt) return
    const reloadAt = Date.parse(forceReloadAt)
    const bootedAt = Date.parse(APP_BOOTED_AT)
    if (!Number.isFinite(reloadAt) || !Number.isFinite(bootedAt)) return
    if (reloadAt <= bootedAt) return
    if (isForceReloadHandled(forceReloadAt)) return
    markSystemForceReloadHandled(forceReloadAt)
    window.location.reload()
  }, [forceReloadAt])

  useEffect(() => {
    const item = currentRef.current
    if (!item || !currentKey) return
    const id = `system-broadcast-${currentKey}`
    let settled = false

    const finish = () => {
      if (settled) return
      settled = true
      setAcked((prev) => {
        if (prev.has(currentKey)) return prev
        const next = new Set(prev)
        next.add(currentKey)
        return next
      })
      void onAcknowledgeRef.current?.(item)
    }

    if (item.kind === 'announcement') {
      openSystemAnnouncementModal(item.announcement, { modalId: id, onAcknowledge: finish })
    } else {
      openReleaseNoteModal(item.note, { modalId: id, onAcknowledge: finish })
    }

    return () => {
      useUIStore.getState().closeModal(id)
    }
  }, [currentKey])

  return null
}
