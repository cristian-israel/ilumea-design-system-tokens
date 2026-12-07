import { Info, OctagonAlert, TriangleAlert } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { Button } from '../components/button'
import { cn } from '../lib/cn'
import { iconClassName } from '../lib/icon'
import type { NoticeSeverity } from './store'
import { useUIStore } from './store'

const SEVERITY_CLASS: Record<NoticeSeverity, string> = {
  info: 'border-info/30 bg-info-subtle text-info-subtle-foreground',
  warning: 'border-warning/30 bg-warning-subtle text-warning-subtle-foreground',
  destructive: 'border-destructive/30 bg-destructive-subtle text-destructive-subtle-foreground',
}

const SEVERITY_ICON: Record<NoticeSeverity, typeof Info> = {
  info: Info,
  warning: TriangleAlert,
  destructive: OctagonAlert,
}

export function NoticeManager() {
  const notice = useUIStore((state) => state.notice)
  const closeNotice = useUIStore((state) => state.closeNotice)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const noticeId = notice?.id

  useEffect(() => {
    if (!noticeId) return
    buttonRef.current?.focus({ preventScroll: true })
  }, [noticeId])

  if (!notice) return null

  const severity = notice.severity ?? 'info'
  const Icon = SEVERITY_ICON[severity]

  const finish = () => {
    notice.onClose?.()
    closeNotice(notice.id)
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <section
        role={severity === 'info' ? 'status' : 'alert'}
        className={cn(
          'pointer-events-auto flex w-full max-w-lg flex-col gap-3 rounded-lg border p-4 shadow-lg motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-2 motion-safe:duration-200',
          SEVERITY_CLASS[severity],
        )}
      >
        <div className="flex items-start gap-3">
          <Icon className={cn(iconClassName.md, 'mt-0.5 shrink-0')} aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-title font-medium">{notice.title}</p>
            {notice.description ? (
              <div className="mt-1 max-h-[min(24rem,60vh)] overflow-y-auto whitespace-pre-wrap text-body">
                {notice.description}
              </div>
            ) : null}
          </div>
        </div>
        <div className="flex justify-end">
          <Button ref={buttonRef} type="button" size="sm" onClick={finish}>
            {notice.actionLabel ?? 'Fechar'}
          </Button>
        </div>
      </section>
    </div>
  )
}
