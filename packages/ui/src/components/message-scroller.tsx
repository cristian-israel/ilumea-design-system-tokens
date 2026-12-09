import { ArrowDown } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type RefObject,
} from 'react'

import { cn } from '../lib/cn'
import { Button, type ButtonProps } from './button'

const BOTTOM_THRESHOLD_PX = 48

type MessageScrollerContextValue = {
  viewportRef: RefObject<HTMLDivElement | null>
  contentRef: RefObject<HTMLDivElement | null>
  autoScroll: boolean
  isAtBottom: boolean
  isAtTop: boolean
  isScrollable: boolean
  scrollToEnd: (behavior?: ScrollBehavior) => void
  scrollToStart: (behavior?: ScrollBehavior) => void
  syncMetrics: () => void
}

const MessageScrollerContext = createContext<MessageScrollerContextValue | null>(null)

export function useMessageScroller() {
  const ctx = useContext(MessageScrollerContext)
  if (!ctx) {
    throw new Error('useMessageScroller deve ser usado dentro de MessageScrollerProvider')
  }
  return ctx
}

export type MessageScrollerProviderProps = {
  children: ReactNode
  autoScroll?: boolean
}

export function MessageScrollerProvider({
  children,
  autoScroll = true,
}: MessageScrollerProviderProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const isAtBottomRef = useRef(true)

  const [isAtBottom, setIsAtBottom] = useState(true)
  const [isAtTop, setIsAtTop] = useState(true)
  const [isScrollable, setIsScrollable] = useState(false)

  const syncMetrics = useCallback(() => {
    const el = viewportRef.current
    if (!el) return
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight)
    const scrollable = maxScroll > 8
    const atBottom = !scrollable || maxScroll - el.scrollTop <= BOTTOM_THRESHOLD_PX
    const atTop = el.scrollTop <= BOTTOM_THRESHOLD_PX

    isAtBottomRef.current = atBottom
    setIsScrollable(scrollable)
    setIsAtBottom(atBottom)
    setIsAtTop(atTop)
  }, [])

  const scrollToEnd = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = viewportRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior })
    isAtBottomRef.current = true
    setIsAtBottom(true)
  }, [])

  const scrollToStart = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = viewportRef.current
    if (!el) return
    el.scrollTo({ top: 0, behavior })
  }, [])

  useEffect(() => {
    const viewport = viewportRef.current
    const content = contentRef.current
    if (!viewport || !content) return

    const onScroll = () => syncMetrics()
    viewport.addEventListener('scroll', onScroll, { passive: true })

    const handleContentChange = () => {
      if (autoScroll && isAtBottomRef.current) {
        viewport.scrollTop = viewport.scrollHeight
      }
      syncMetrics()
    }

    const resizeObserver = new ResizeObserver(handleContentChange)
    resizeObserver.observe(viewport)
    resizeObserver.observe(content)

    const mutationObserver = new MutationObserver(handleContentChange)
    mutationObserver.observe(content, { childList: true, subtree: true })

    // Posiciona no fundo no mount inicial
    if (autoScroll) {
      viewport.scrollTop = viewport.scrollHeight
    }
    syncMetrics()

    return () => {
      viewport.removeEventListener('scroll', onScroll)
      resizeObserver.disconnect()
      mutationObserver.disconnect()
    }
  }, [autoScroll, syncMetrics])

  const value = useMemo<MessageScrollerContextValue>(
    () => ({
      viewportRef,
      contentRef,
      autoScroll,
      isAtBottom,
      isAtTop,
      isScrollable,
      scrollToEnd,
      scrollToStart,
      syncMetrics,
    }),
    [autoScroll, isAtBottom, isAtTop, isScrollable, scrollToEnd, scrollToStart, syncMetrics],
  )

  return (
    <MessageScrollerContext.Provider value={value}>
      {children}
    </MessageScrollerContext.Provider>
  )
}

export type MessageScrollerProps = ComponentProps<'div'>

export function MessageScroller({ className, ...props }: MessageScrollerProps) {
  return (
    <div
      data-slot="message-scroller"
      className={cn(
        'group/message-scroller relative flex size-full min-h-0 flex-col overflow-hidden',
        className,
      )}
      {...props}
    />
  )
}

export type MessageScrollerViewportProps = ComponentProps<'div'>

export function MessageScrollerViewport({
  className,
  ...props
}: MessageScrollerViewportProps) {
  const { viewportRef } = useMessageScroller()

  return (
    <div
      ref={viewportRef}
      data-slot="message-scroller-viewport"
      className={cn(
        'size-full min-h-0 min-w-0 overflow-y-auto overscroll-contain',
        className,
      )}
      {...props}
    />
  )
}

export type MessageScrollerContentProps = ComponentProps<'div'>

export function MessageScrollerContent({
  className,
  ...props
}: MessageScrollerContentProps) {
  const { contentRef } = useMessageScroller()

  return (
    <div
      ref={contentRef}
      data-slot="message-scroller-content"
      className={cn('flex h-max min-h-full flex-col gap-4', className)}
      {...props}
    />
  )
}

export type MessageScrollerItemProps = ComponentProps<'div'> & {
  messageId?: string
  scrollAnchor?: boolean
}

export function MessageScrollerItem({
  className,
  messageId,
  scrollAnchor: _scrollAnchor = false,
  ...props
}: MessageScrollerItemProps) {
  return (
    <div
      data-slot="message-scroller-item"
      data-message-id={messageId}
      className={cn('min-w-0 shrink-0', className)}
      {...props}
    />
  )
}

export type MessageScrollerButtonProps = Omit<ButtonProps, 'onClick'> & {
  direction?: 'start' | 'end'
  onClick?: ButtonProps['onClick']
}

export function MessageScrollerButton({
  direction = 'end',
  className,
  children,
  variant = 'secondary',
  size = 'icon-sm',
  onClick,
  ...props
}: MessageScrollerButtonProps) {
  const { isAtBottom, isAtTop, isScrollable, scrollToEnd, scrollToStart } =
    useMessageScroller()

  const active =
    isScrollable && (direction === 'end' ? !isAtBottom : !isAtTop)

  return (
    <Button
      type="button"
      data-slot="message-scroller-button"
      data-direction={direction}
      data-active={active}
      variant={variant}
      size={size}
      onClick={(e) => {
        if (direction === 'end') scrollToEnd('smooth')
        else scrollToStart('smooth')
        onClick?.(e)
      }}
      className={cn(
        'absolute left-1/2 -translate-x-1/2 rounded-full border border-border bg-card text-foreground shadow-md transition-[transform,opacity] duration-200 ease-out hover:bg-muted motion-reduce:transition-none',
        direction === 'end' ? 'bottom-3' : 'top-3',
        active
          ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
          : direction === 'end'
            ? 'pointer-events-none translate-y-3 scale-95 opacity-0'
            : 'pointer-events-none -translate-y-3 scale-95 opacity-0',
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <ArrowDown
            className={cn('size-4', direction === 'start' && 'rotate-180')}
          />
          <span className="sr-only">
            {direction === 'end'
              ? 'Ir para a ultima mensagem'
              : 'Ir para o inicio'}
          </span>
        </>
      )}
    </Button>
  )
}
