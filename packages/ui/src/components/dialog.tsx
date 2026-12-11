import { GripVertical, X } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'

import { cn } from '../lib/cn'
import { iconClassName } from '../lib/icon'
import { overlayBackdropClassName } from '../lib/overlay-backdrop'
import { overlayModalSizeClass, type OverlaySize } from '../overlay/size'
import { Button } from './button'

export function Dialog(props: ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root {...props} />
}

export function DialogContent({
  className,
  children,
  size = 'md',
  showCloseButton = true,
  draggable = true,
  style,
  ...props
}: ComponentProps<typeof DialogPrimitive.Content> & {
  size?: OverlaySize
  showCloseButton?: boolean
  /** Botão ao lado de Fechar para arrastar o modal. */
  draggable?: boolean
}) {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStartRef = useRef<{
    pointerX: number
    pointerY: number
    offsetX: number
    offsetY: number
  } | null>(null)

  useEffect(() => {
    return () => {
      dragStartRef.current = null
    }
  }, [])

  const onMovePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (!draggable || event.button !== 0) return
      event.preventDefault()
      event.stopPropagation()

      dragStartRef.current = {
        pointerX: event.clientX,
        pointerY: event.clientY,
        offsetX: offset.x,
        offsetY: offset.y,
      }
      setIsDragging(true)

      const onPointerMove = (moveEvent: PointerEvent) => {
        if (!dragStartRef.current) return
        const dx = moveEvent.clientX - dragStartRef.current.pointerX
        const dy = moveEvent.clientY - dragStartRef.current.pointerY
        setOffset({
          x: dragStartRef.current.offsetX + dx,
          y: dragStartRef.current.offsetY + dy,
        })
      }

      const onPointerUp = () => {
        dragStartRef.current = null
        setIsDragging(false)
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('pointerup', onPointerUp)
      }

      window.addEventListener('pointermove', onPointerMove)
      window.addEventListener('pointerup', onPointerUp)
    },
    [draggable, offset.x, offset.y],
  )

  const contentStyle: CSSProperties | undefined = draggable
    ? {
        ...style,
        transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
      }
    : style

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={overlayBackdropClassName} />
      <DialogPrimitive.Content
        data-surface="card"
        className={cn(
          'fixed top-1/2 left-1/2 z-50 flex max-h-[85vh] flex-col gap-4 overflow-hidden rounded-lg border border-border bg-popover p-4 text-popover-foreground shadow-lg',
          !draggable && '-translate-x-1/2 -translate-y-1/2',
          isDragging && 'transition-none select-none',
          overlayModalSizeClass[size],
          className,
        )}
        style={contentStyle}
        {...props}
      >
        {children}
        {showCloseButton || draggable ? (
          <div className="absolute top-3 right-3 flex items-center gap-0.5">
            {draggable ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="cursor-grab active:cursor-grabbing"
                aria-label="Mover"
                onPointerDown={onMovePointerDown}
              >
                <GripVertical className={iconClassName.sm} aria-hidden />
              </Button>
            ) : null}
            {showCloseButton ? (
              <DialogPrimitive.Close asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Fechar">
                  <X className={iconClassName.sm} aria-hidden />
                </Button>
              </DialogPrimitive.Close>
            ) : null}
          </div>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex flex-col gap-1 pr-16', className)} {...props} />
}

export function DialogTitle(props: ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className="font-heading text-title font-medium" {...props} />
}

export function DialogDescription(props: ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description className="text-body text-muted-foreground" {...props} />
}

export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex justify-end gap-2', className)} {...props} />
}
