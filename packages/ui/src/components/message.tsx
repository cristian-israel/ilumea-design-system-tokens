import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

export type MessageGroupProps = ComponentProps<'div'>

export function MessageGroup({ className, ...props }: MessageGroupProps) {
  return (
    <div
      data-slot="message-group"
      className={cn('flex min-w-0 flex-col gap-1.5', className)}
      {...props}
    />
  )
}

export type MessageProps = ComponentProps<'div'> & {
  align?: 'start' | 'end'
}

export function Message({
  className,
  align = 'start',
  ...props
}: MessageProps) {
  return (
    <div
      data-slot="message"
      data-align={align}
      className={cn(
        'group/message relative flex w-full min-w-0 gap-2 text-body data-[align=end]:flex-row-reverse',
        className,
      )}
      {...props}
    />
  )
}

export type MessageAvatarProps = ComponentProps<'div'>

export function MessageAvatar({ className, ...props }: MessageAvatarProps) {
  return (
    <div
      data-slot="message-avatar"
      className={cn(
        'flex size-6 shrink-0 items-center justify-center self-end overflow-hidden rounded-full group-has-data-[slot=message-footer]/message:-translate-y-5',
        className,
      )}
      {...props}
    />
  )
}

export type MessageContentProps = ComponentProps<'div'>

export function MessageContent({ className, ...props }: MessageContentProps) {
  return (
    <div
      data-slot="message-content"
      className={cn(
        'flex w-full min-w-0 flex-col gap-1 wrap-break-word group-data-[align=end]/message:*:data-slot:self-end',
        className,
      )}
      {...props}
    />
  )
}

export type MessageHeaderProps = ComponentProps<'div'>

export function MessageHeader({ className, ...props }: MessageHeaderProps) {
  return (
    <div
      data-slot="message-header"
      className={cn(
        'flex max-w-full min-w-0 items-center gap-1.5 px-2 text-caption font-medium text-muted-foreground group-has-data-[variant=ghost]/message:px-0',
        className,
      )}
      {...props}
    />
  )
}

export type MessageFooterProps = ComponentProps<'div'>

export function MessageFooter({ className, ...props }: MessageFooterProps) {
  return (
    <div
      data-slot="message-footer"
      className={cn(
        'flex max-w-full min-w-0 items-center px-2 text-caption text-muted-foreground group-has-data-[variant=ghost]/message:px-0 group-data-[align=end]/message:justify-end',
        className,
      )}
      {...props}
    />
  )
}

export type MessageSystemProps = ComponentProps<'div'>

export function MessageSystem({ className, children, ...props }: MessageSystemProps) {
  return (
    <div
      data-slot="message-system"
      className={cn(
        'flex items-center gap-2 py-1 text-caption text-muted-foreground',
        className,
      )}
      {...props}
    >
      <span className="h-px flex-1 bg-border/60" aria-hidden="true" />
      <span className="shrink-0 text-center">{children}</span>
      <span className="h-px flex-1 bg-border/60" aria-hidden="true" />
    </div>
  )
}

function toValidDate(value?: Date | string | null): Date | null {
  if (!value) return null
  const d = value instanceof Date ? value : new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export function isSameMessageDay(
  a?: Date | string | null,
  b?: Date | string | null,
): boolean {
  const da = toValidDate(a)
  const db = toValidDate(b)
  if (!da || !db) return false
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  )
}

export function isSameMessageMinute(
  a?: Date | string | null,
  b?: Date | string | null,
): boolean {
  const da = toValidDate(a)
  const db = toValidDate(b)
  if (!da || !db) return false
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate() &&
    da.getHours() === db.getHours() &&
    da.getMinutes() === db.getMinutes()
  )
}

/**
 * Decide se a mensagem atual inicia um novo bloco visual (com `tail={true}` na `Bubble`).
 * Retorna `true` quando não há mensagem anterior no grupo ou quando mudou o minuto / excedeu `maxGapMinutes`.
 */
export function shouldStartBubbleCluster(
  prevDate?: Date | string | null,
  currDate?: Date | string | null,
  maxGapMinutes = 1,
): boolean {
  if (!prevDate) return true
  if (maxGapMinutes <= 1) {
    return !isSameMessageMinute(prevDate, currDate)
  }
  const da = toValidDate(prevDate)
  const db = toValidDate(currDate)
  if (!da || !db) return true
  return Math.abs(db.getTime() - da.getTime()) >= maxGapMinutes * 60_000
}

export function formatMessageTime(value?: Date | string | null): string {
  const d = toValidDate(value)
  if (!d) return ''
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

export function formatMessageDayLabel(value?: Date | string | null): string {
  const d = toValidDate(value)
  if (!d) return ''
  const now = new Date()
  if (isSameMessageDay(d, now)) return 'Hoje'
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (isSameMessageDay(d, yesterday)) return 'Ontem'
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export type MessageDateSeparatorProps = ComponentProps<'div'> & {
  date?: Date | string | null
}

/**
 * Separador de data estilo Trace adaptado ao Ilumea para dividir dias em feeds de mensagens/atualizações.
 */
export function MessageDateSeparator({
  date,
  children,
  className,
  ...props
}: MessageDateSeparatorProps) {
  const content = children ?? (date ? formatMessageDayLabel(date) : null)
  if (!content) return null

  return (
    <div
      data-slot="message-date-separator"
      role="separator"
      className={cn(
        'flex items-center gap-3 py-1.5 text-caption text-muted-foreground',
        className,
      )}
      {...props}
    >
      <span className="h-px flex-1 bg-border/60" aria-hidden="true" />
      <span className="shrink-0 rounded-full border border-border/70 bg-muted/60 px-2.5 py-0.5 text-caption font-medium tabular-nums text-muted-foreground">
        {content}
      </span>
      <span className="h-px flex-1 bg-border/60" aria-hidden="true" />
    </div>
  )
}
