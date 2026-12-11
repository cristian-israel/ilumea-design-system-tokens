import { Button, cn } from '@cristian-israel/ilumea_ui'
import {
  FlipHorizontal2,
  FlipVertical2,
  Maximize2,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useRef, useState } from 'react'

export const MIN_IMAGE_SCALE = 0.25
export const MAX_IMAGE_SCALE = 5
export const IMAGE_ZOOM_STEP = 0.25

export type ImageTransform = {
  scale: number
  rotate: number
  flipX: boolean
  flipY: boolean
  offset: { x: number; y: number }
}

export const DEFAULT_IMAGE_TRANSFORM: ImageTransform = {
  scale: 1,
  rotate: 0,
  flipX: false,
  flipY: false,
  offset: { x: 0, y: 0 },
}

export function clampImageScale(value: number): number {
  const clamped = Math.min(MAX_IMAGE_SCALE, Math.max(MIN_IMAGE_SCALE, value))
  return Math.round(clamped * 100) / 100
}

export function isDefaultImageTransform(t: ImageTransform): boolean {
  return (
    t.scale === 1 &&
    t.rotate % 360 === 0 &&
    !t.flipX &&
    !t.flipY &&
    t.offset.x === 0 &&
    t.offset.y === 0
  )
}

export function ImageViewerControls({
  transform,
  onZoomIn,
  onZoomOut,
  onRotateLeft,
  onRotateRight,
  onFlipX,
  onFlipY,
  onReset,
}: {
  transform: ImageTransform
  onZoomIn: () => void
  onZoomOut: () => void
  onRotateLeft: () => void
  onRotateRight: () => void
  onFlipX: () => void
  onFlipY: () => void
  onReset: () => void
}) {
  const isDefault = isDefaultImageTransform(transform)

  return (
    <div className="flex flex-wrap items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="text-white/80 hover:bg-white/10 hover:text-white"
        aria-label="Diminuir zoom"
        disabled={transform.scale <= MIN_IMAGE_SCALE}
        onClick={onZoomOut}
      >
        <ZoomOut className="size-4" aria-hidden />
      </Button>
      <span className="min-w-11 text-center font-mono text-caption tabular-nums text-white/80">
        {Math.round(transform.scale * 100)}%
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="text-white/80 hover:bg-white/10 hover:text-white"
        aria-label="Aumentar zoom"
        disabled={transform.scale >= MAX_IMAGE_SCALE}
        onClick={onZoomIn}
      >
        <ZoomIn className="size-4" aria-hidden />
      </Button>

      <span className="mx-1 h-4 w-px bg-white/15" aria-hidden />

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="text-white/80 hover:bg-white/10 hover:text-white"
        aria-label="Girar 90 graus à esquerda"
        onClick={onRotateLeft}
      >
        <RotateCcw className="size-4" aria-hidden />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="text-white/80 hover:bg-white/10 hover:text-white"
        aria-label="Girar 90 graus à direita"
        onClick={onRotateRight}
      >
        <RotateCw className="size-4" aria-hidden />
      </Button>

      <span className="mx-1 h-4 w-px bg-white/15" aria-hidden />

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={cn(
          'text-white/80 hover:bg-white/10 hover:text-white',
          transform.flipX && 'bg-white/15 text-white',
        )}
        aria-label="Inverter horizontalmente"
        aria-pressed={transform.flipX}
        onClick={onFlipX}
      >
        <FlipHorizontal2 className="size-4" aria-hidden />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={cn(
          'text-white/80 hover:bg-white/10 hover:text-white',
          transform.flipY && 'bg-white/15 text-white',
        )}
        aria-label="Inverter verticalmente"
        aria-pressed={transform.flipY}
        onClick={onFlipY}
      >
        <FlipVertical2 className="size-4" aria-hidden />
      </Button>

      <span className="mx-1 h-4 w-px bg-white/15" aria-hidden />

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="text-white/80 hover:bg-white/10 hover:text-white"
        aria-label="Resetar visualização"
        disabled={isDefault}
        onClick={onReset}
      >
        <Maximize2 className="size-4" aria-hidden />
      </Button>
    </div>
  )
}

export function ImageViewerStage({
  src,
  alt,
  transform,
  onZoomDelta,
  onToggleDoubleClickZoom,
  onPanChange,
}: {
  src: string
  alt: string
  transform: ImageTransform
  onZoomDelta: (delta: number) => void
  onToggleDoubleClickZoom: () => void
  onPanChange: (offset: { x: number; y: number }) => void
}) {
  const [dragging, setDragging] = useState(false)
  const dragOriginRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    originX: number
    originY: number
  } | null>(null)

  const canPan = transform.scale > 1

  return (
    <div
      className={cn(
        'flex h-full w-full items-center justify-center overflow-hidden select-none',
        canPan ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in',
      )}
      onWheel={(event) => {
        event.preventDefault()
        const delta = event.deltaY < 0 ? IMAGE_ZOOM_STEP : -IMAGE_ZOOM_STEP
        onZoomDelta(delta)
      }}
      onDoubleClick={() => onToggleDoubleClickZoom()}
      onPointerDown={(event) => {
        if (!canPan || event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        dragOriginRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          originX: transform.offset.x,
          originY: transform.offset.y,
        }
        setDragging(true)
      }}
      onPointerMove={(event) => {
        const origin = dragOriginRef.current
        if (!origin || origin.pointerId !== event.pointerId) return
        onPanChange({
          x: origin.originX + (event.clientX - origin.startX),
          y: origin.originY + (event.clientY - origin.startY),
        })
      }}
      onPointerUp={(event) => {
        if (dragOriginRef.current?.pointerId === event.pointerId) {
          dragOriginRef.current = null
          setDragging(false)
        }
      }}
      onPointerCancel={(event) => {
        if (dragOriginRef.current?.pointerId === event.pointerId) {
          dragOriginRef.current = null
          setDragging(false)
        }
      }}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        className={cn(
          'max-h-full max-w-full object-contain',
          !dragging &&
            'transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:transition-none',
        )}
        style={{
          transform: `translate3d(${transform.offset.x}px, ${transform.offset.y}px, 0) scale(${transform.scale}) rotate(${transform.rotate}deg) scaleX(${transform.flipX ? -1 : 1}) scaleY(${transform.flipY ? -1 : 1})`,
        }}
      />
    </div>
  )
}
