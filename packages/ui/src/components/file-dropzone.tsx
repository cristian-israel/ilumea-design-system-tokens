import { UploadCloud } from 'lucide-react'
import { useRef, useState } from 'react'
import type { DragEvent } from 'react'

import { cn } from '../lib/cn'
import { iconClassName } from '../lib/icon'

export type FileDropzoneProps = {
  id?: string
  accept?: string
  multiple?: boolean
  disabled?: boolean
  title?: string
  description?: string
  onFilesSelected?: (files: File[]) => void
  className?: string
}

export function FileDropzone({
  id,
  accept,
  multiple = true,
  disabled = false,
  title = 'Clique para selecionar ou arraste os arquivos aqui',
  description,
  onFilesSelected,
  className,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const emitFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return
    onFilesSelected?.(Array.from(list))
  }

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setDragging(false)
    if (disabled) return
    emitFiles(event.dataTransfer.files)
  }

  return (
    <div className={cn('w-full', className)}>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          emitFiles(event.target.files)
          event.target.value = ''
        }}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-surface-inset px-4 py-6 text-center outline-none transition-colors',
          'hover:border-primary/50 hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring',
          dragging && 'border-primary bg-primary-subtle/40',
          disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <UploadCloud className={cn(iconClassName.lg, 'text-muted-foreground')} aria-hidden />
        <span className="text-label font-medium text-foreground">{title}</span>
        {description ? (
          <span className="text-caption text-muted-foreground">{description}</span>
        ) : null}
      </button>
    </div>
  )
}
