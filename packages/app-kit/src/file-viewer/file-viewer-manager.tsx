import { Button, Dialog, DialogContent, DialogTitle } from '@cristian-israel/ilumea_ui'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect } from 'react'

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
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, next, prev, close])

  if (!isOpen || files.length === 0) return null

  const current = files[currentIndex]
  const key = itemKey(current.id, current.url, current.name)
  const blob = blobs[key]
  const kind = current.kind ?? 'outro'

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent
        size="viewer"
        showCloseButton={false}
        draggable={false}
        className="flex h-full flex-col gap-0 overflow-hidden border-white/10 bg-black/95 p-0 text-white"
      >
        <DialogTitle className="sr-only">Visualizador de arquivos</DialogTitle>
        <div className="flex shrink-0 items-center gap-2 border-b border-white/10 px-3 py-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-label font-medium">{current.name}</p>
            <p className="text-caption text-white/60">
              {currentIndex + 1} / {files.length}
            </p>
          </div>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Fechar" onClick={close}>
            <X className="size-4" />
          </Button>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center p-4">
          {files.length > 1 ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute left-2 z-10 text-white"
              aria-label="Anterior"
              disabled={currentIndex === 0}
              onClick={prev}
            >
              <ChevronLeft className="size-5" />
            </Button>
          ) : null}

          <div className="flex h-full max-h-full w-full max-w-full items-center justify-center">
            {blob?.loading ? (
              <p className="text-body text-white/70">Carregando…</p>
            ) : blob?.error ? (
              <div className="grid gap-2 text-center">
                <p className="text-body text-destructive">{blob.error}</p>
                <Button type="button" size="sm" variant="secondary" onClick={() => void fetchFile(currentIndex)}>
                  Tentar de novo
                </Button>
              </div>
            ) : blob?.blobUrl && kind === 'imagem' ? (
              <img
                src={blob.blobUrl}
                alt={current.name}
                className="max-h-full max-w-full object-contain"
              />
            ) : blob?.blobUrl && kind === 'pdf' ? (
              <iframe title={current.name} src={blob.blobUrl} className="h-full min-h-[24rem] w-full rounded-md bg-white" />
            ) : blob?.blobUrl ? (
              <a
                href={blob.blobUrl}
                download={current.name}
                className="text-body text-primary underline"
              >
                Baixar {current.name}
              </a>
            ) : (
              <p className="text-body text-white/70">Sem prévia</p>
            )}
          </div>

          {files.length > 1 ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-2 z-10 text-white"
              aria-label="Próximo"
              disabled={currentIndex >= files.length - 1}
              onClick={next}
            >
              <ChevronRight className="size-5" />
            </Button>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
