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
