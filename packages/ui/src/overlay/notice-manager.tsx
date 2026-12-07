import { Info, OctagonAlert, TriangleAlert } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { Badge } from '../components/badge'
import { Button } from '../components/button'
import { Card } from '../components/card'
import { cn } from '../lib/cn'
import { iconClassName } from '../lib/icon'
import type { NoticeSeverity } from './store'
import { useUIStore } from './store'

const SEVERITY_ICON: Record<NoticeSeverity, typeof Info> = {
  info: Info,
  warning: TriangleAlert,
  destructive: OctagonAlert,
}

const ICON_CLASS: Record<NoticeSeverity, string> = {
  info: 'text-info',
  warning: 'text-warning',
  destructive: 'text-destructive',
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
    <div className="pointer-events-none fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-50 flex justify-center px-4">
      <Card
        role={severity === 'info' ? 'status' : 'alert'}
        className="pointer-events-auto flex w-full max-w-lg flex-col gap-4 p-4 shadow-md motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-2 motion-safe:duration-200"
      >
        <div className="flex items-start gap-3">
          <Icon className={cn(iconClassName.md, 'mt-0.5 shrink-0', ICON_CLASS[severity])} aria-hidden />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-heading text-title font-medium">{notice.title}</p>
              {notice.label ? <Badge variant={severity}>{notice.label}</Badge> : null}
            </div>
            {notice.description ? (
              <p className="max-h-[40vh] overflow-y-auto whitespace-pre-wrap text-body text-muted-foreground">
                {notice.description}
              </p>
            ) : null}
          </div>
        </div>
        <div className="flex justify-end">
          <Button
            ref={buttonRef}
            type="button"
            size="sm"
            variant={notice.actionVariant ?? 'default'}
            onClick={finish}
          >
            {notice.actionLabel ?? 'Fechar'}
          </Button>
        </div>
      </Card>
    </div>
  )
}
