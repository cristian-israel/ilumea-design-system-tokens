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
    <div className="pointer-events-none fixed inset-x-0 top-[calc(var(--topbar-height)+1rem)] z-50 flex justify-center px-4">
      <Card
        role={severity === 'info' ? 'status' : 'alert'}
        className="pointer-events-auto grid w-full max-w-lg grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-3 p-4 shadow-md motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-2 motion-safe:duration-200 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
      >
        <Icon
          className={cn(iconClassName.md, 'col-start-1 row-start-1 mt-0.5', ICON_CLASS[severity])}
          aria-hidden
        />
        <p className="col-start-2 row-start-1 min-w-0 font-heading text-title font-medium text-balance">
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
          <p className="col-start-2 row-start-2 max-h-[40vh] overflow-y-auto whitespace-pre-wrap text-body text-muted-foreground sm:col-span-2">
            {notice.description}
          </p>
        ) : null}
        <Button
          ref={buttonRef}
          type="button"
          size="sm"
          variant={notice.actionVariant ?? 'default'}
          className="col-start-2 row-start-3 justify-self-end sm:col-start-3 sm:row-start-1"
          onClick={finish}
        >
          {notice.actionLabel ?? 'Fechar'}
        </Button>
      </Card>
    </div>
  )
}
