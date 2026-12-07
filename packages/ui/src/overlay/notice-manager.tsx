import { Info, OctagonAlert, TriangleAlert } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { Badge } from '../components/badge'
import { Button } from '../components/button'
import { Card } from '../components/card'
import { cn } from '../lib/cn'
import { iconClassName } from '../lib/icon'
import { overlayBackdropClassName } from '../lib/overlay-backdrop'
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
    <>
      <div className={overlayBackdropClassName} data-state="open" aria-hidden />
      <div className="pointer-events-none fixed inset-x-0 top-[calc(var(--topbar-height)+0.5rem)] z-50 flex justify-center px-4">
        <Card
          role={severity === 'info' ? 'status' : 'alert'}
          className="pointer-events-auto flex w-full min-w-72 max-w-lg flex-col gap-3 p-4 shadow-md motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-2 motion-safe:duration-200"
        >
          <div className="flex items-start gap-3">
            <Icon className={cn(iconClassName.md, 'mt-0.5 shrink-0', ICON_CLASS[severity])} aria-hidden />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="font-heading text-title font-medium text-balance">
                {notice.title}
                {notice.label ? (
                  <>
                    {' '}
                    <Badge variant={severity} className="align-middle">
                      {notice.label}
                    </Badge>
                  </>
                ) : null}
              </p>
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
    </>
  )
}
