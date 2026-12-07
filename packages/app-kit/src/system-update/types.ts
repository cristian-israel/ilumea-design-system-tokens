export type SystemReleaseNoteItem = {
  id: string
  version: string
  title: string
  summary?: string | null
  highlights: string[]
  publishedAt: string
  authorName?: string | null
  notifyUsersModal?: boolean
}

export type CreateSystemReleaseNoteInput = {
  version: string
  title: string
  summary?: string
  highlights: string[]
  notifyUsersModal: boolean
}

export type SystemSessionsSummary = {
  totalSessions: number
  uniqueUsers?: number
}

export type SystemSessionsAdapter = {
  title?: string
  description?: string
  badgeLabel?: string
  summary: SystemSessionsSummary | null
  isLoading?: boolean
  onConsult: () => void | Promise<void>
}

export type SystemForceReloadResult = {
  notifiedSessions?: number
  uniqueUsers?: number
  triggeredAt?: string
}

export type SystemForceReloadAdapter = {
  permission?: string
  includeCurrentTabDefault?: boolean
  isBusy?: boolean
  onTrigger: (input: {
    includeCurrentTab: boolean
    reason?: string
  }) => Promise<SystemForceReloadResult | void>
  onQuickAnnouncement?: () => void
}

export type SystemReleaseNotesAdapter = {
  items: SystemReleaseNoteItem[]
  isLoading?: boolean
  managePermission?: string
  onRefresh?: () => void | Promise<void>
  onCreate?: (input: CreateSystemReleaseNoteInput) => Promise<void>
  onDelete?: (item: SystemReleaseNoteItem) => Promise<void>
}

export type SystemUpdateAudience = 'user' | 'operator'

export type SystemUpdatePanelProps = {
  title?: string
  description?: string
  /**
   * `user`: notas e a build desta sessão.
   * `operator`: inclui sessões conectadas, reload e gestão das notas.
   */
  audience?: SystemUpdateAudience
  sessions?: SystemSessionsAdapter | null
  forceReload?: SystemForceReloadAdapter | null
  releaseNotes?: SystemReleaseNotesAdapter | null
}
