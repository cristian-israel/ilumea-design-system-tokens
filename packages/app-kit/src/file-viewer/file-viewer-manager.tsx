import { Button, Dialog, DialogContent, DialogTitle } from '@cristian-israel/ilumea_ui'
import { ChevronLeft, ChevronRight, Download, FileText, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import {
  clampImageScale,
  DEFAULT_IMAGE_TRANSFORM,
  IMAGE_ZOOM_STEP,
  ImageViewerControls,
  ImageViewerStage,
  type ImageTransform,
} from './image-viewer-stage'
import { useFileViewerStore } from './store'

function itemKey(id: string, url: string | undefined, name: string) {
  return id || url || name
}

export function FileViewerManager() {
  const isOpen = useFileViewerStore((state) => state.isOpen)
  const files = useFileViewerStore((state) => state.files)
  const currentIndex = useFileViewerStore((state) => state.currentIndex)
  const blobs = useFileViewerStore((state) => state.blobs)
  const close = useFileViewerStore((state) => state.close)
  const next = useFileViewerStore((state) => state.next)
  const prev = useFileViewerStore((state) => state.prev)
  const fetchFile = useFileViewerStore((state) => state.fetchFile)

  const [transform, setTransform] = useState<ImageTransform>(DEFAULT_IMAGE_TRANSFORM)

  const current = isOpen && files.length > 0 ? files[currentIndex] : undefined
  const key = current ? itemKey(current.id, current.url, current.name) : ''
  const kind = current?.kind ?? 'outro'
  const isImage = kind === 'imagem'

  const resetTransform = useCallback(() => {
    setTransform(DEFAULT_IMAGE_TRANSFORM)
  }, [])

  const zoomBy = useCallback((delta: number) => {
    setTransform((prevState) => {
      const nextScale = clampImageScale(prevState.scale + delta)
      return {
        ...prevState,
        scale: nextScale,
        offset: nextScale <= 1 ? { x: 0, y: 0 } : prevState.offset,
      }
    })
  }, [])

  const toggleDoubleClickZoom = useCallback(() => {
    setTransform((prevState) =>
      prevState.scale > 1
        ? { ...prevState, scale: 1, offset: { x: 0, y: 0 } }
        : { ...prevState, scale: 2 },
    )
  }, [])

  const rotateBy = useCallback((deg: number) => {
    setTransform((prevState) => ({ ...prevState, rotate: prevState.rotate + deg }))
  }, [])

  const toggleFlipX = useCallback(() => {
    setTransform((prevState) => ({ ...prevState, flipX: !prevState.flipX }))
  }, [])

  const toggleFlipY = useCallback(() => {
    setTransform((prevState) => ({ ...prevState, flipY: !prevState.flipY }))
  }, [])

  const setPanOffset = useCallback((offset: { x: number; y: number }) => {
    setTransform((prevState) => ({ ...prevState, offset }))
  }, [])

  useEffect(() => {
    resetTransform()
  }, [key, currentIndex, isOpen, resetTransform])

  useEffect(() => {
    if (!isOpen || files.length === 0) return
    void fetchFile(currentIndex)
    if (currentIndex > 0) void fetchFile(currentIndex - 1)
    if (currentIndex < files.length - 1) void fetchFile(currentIndex + 1)
  }, [isOpen, files.length, currentIndex, fetchFile])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') prev()
      if (event.key === 'ArrowRight') next()
      if (event.key === 'Escape') close()
      if (!isImage) return
      if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        zoomBy(IMAGE_ZOOM_STEP)
      } else if (event.key === '-') {
        event.preventDefault()
        zoomBy(-IMAGE_ZOOM_STEP)
      } else if (event.key === '0') {
        event.preventDefault()
        resetTransform()
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault()
        rotateBy(event.shiftKey ? -90 : 90)
      } else if (event.key === 'h' || event.key === 'H') {
        event.preventDefault()
        toggleFlipX()
      } else if (event.key === 'v' || event.key === 'V') {
        event.preventDefault()
        toggleFlipY()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, isImage, next, prev, close, zoomBy, resetTransform, rotateBy, toggleFlipX, toggleFlipY])

  if (!isOpen || !current) return null

  const blob = blobs[key]

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent
        size="viewer"
        showCloseButton={false}
        draggable={false}
        className="flex h-full flex-col gap-0 overflow-hidden border-white/10 bg-black/95 p-0 text-white"
      >
        <DialogTitle className="sr-only">Visualizador de arquivos</DialogTitle>
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-white/10 px-3 py-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-label font-medium">{current.name}</p>
            <p className="text-caption text-white/60">
              {currentIndex + 1} / {files.length}
            </p>
          </div>

          {isImage && blob?.blobUrl ? (
            <ImageViewerControls
              transform={transform}
              onZoomIn={() => zoomBy(IMAGE_ZOOM_STEP)}
              onZoomOut={() => zoomBy(-IMAGE_ZOOM_STEP)}
              onRotateLeft={() => rotateBy(-90)}
              onRotateRight={() => rotateBy(90)}
              onFlipX={toggleFlipX}
              onFlipY={toggleFlipY}
              onReset={resetTransform}
            />
          ) : null}

          {blob?.blobUrl ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-white/80 hover:bg-white/10 hover:text-white"
              aria-label="Baixar arquivo"
              asChild
            >
              <a href={blob.blobUrl} download={current.name}>
                <Download className="size-4" aria-hidden />
              </a>
            </Button>
          ) : null}

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-white/80 hover:bg-white/10 hover:text-white"
            aria-label="Fechar"
            onClick={close}
          >
            <X className="size-4" aria-hidden />
          </Button>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center p-4">
          {files.length > 1 ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute left-2 z-10 text-white hover:bg-white/10 hover:text-white"
              aria-label="Anterior"
              disabled={currentIndex === 0}
              onClick={prev}
            >
              <ChevronLeft className="size-5" aria-hidden />
            </Button>
          ) : null}

          <div className="flex h-full max-h-full w-full max-w-full items-center justify-center overflow-hidden">
            {blob?.loading ? (
              <p className="text-body text-white/70">Carregando arquivo…</p>
            ) : blob?.error ? (
              <div className="grid gap-2 text-center">
                <p className="text-body text-destructive">{blob.error}</p>
                <Button type="button" size="sm" variant="secondary" onClick={() => void fetchFile(currentIndex)}>
                  Tentar de novo
                </Button>
              </div>
            ) : blob?.blobUrl && isImage ? (
              <ImageViewerStage
                key={key}
                src={blob.blobUrl}
                alt={current.name}
                transform={transform}
                onZoomDelta={zoomBy}
                onToggleDoubleClickZoom={toggleDoubleClickZoom}
                onPanChange={setPanOffset}
              />
            ) : blob?.blobUrl && kind === 'pdf' ? (
              <iframe
                title={current.name}
                src={blob.blobUrl}
                className="h-full min-h-[24rem] w-full rounded-md bg-white"
              />
            ) : blob?.blobUrl ? (
              <div className="flex max-w-sm flex-col items-center gap-4 rounded-xl border border-white/10 bg-white/5 px-8 py-10 text-center">
                <div className="flex size-14 items-center justify-center rounded-xl border border-white/15 bg-white/5">
                  <FileText className="size-7 text-white/80" aria-hidden />
                </div>
                <div className="space-y-2">
                  <p className="text-label font-medium text-white">Pré-visualização indisponível</p>
                  <p className="text-body text-white/60">
                    Este formato não tem visualização direta. Baixe o arquivo para abrir no aplicativo.
                  </p>
                </div>
                <Button type="button" size="sm" variant="secondary" asChild>
                  <a href={blob.blobUrl} download={current.name}>
                    <Download className="size-4" aria-hidden />
                    Baixar {current.name}
                  </a>
                </Button>
              </div>
            ) : (
              <p className="text-body text-white/70">Sem prévia</p>
            )}
          </div>

          {files.length > 1 ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-2 z-10 text-white hover:bg-white/10 hover:text-white"
              aria-label="Próximo"
              disabled={currentIndex >= files.length - 1}
              onClick={next}
            >
              <ChevronRight className="size-5" aria-hidden />
            </Button>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
