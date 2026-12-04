import { Button } from '@cristian-israel/ilumea_ui'
import { GripVertical, Plus, Trash2 } from 'lucide-react'
import { useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from 'react'
import {
  type ArrayPath,
  type Control,
  type FieldArray,
  type FieldValues,
  useFieldArray,
} from 'react-hook-form'

import { cn } from '../lib/cn'

export type RHFFieldArrayRenderArgs = {
  index: number
  /** Prefixo RHF da linha, ex.: `campos_abertura.0` */
  path: string
  id: string
}

export type RHFFieldArrayProps<
  TFieldValues extends FieldValues,
  TName extends ArrayPath<TFieldValues> = ArrayPath<TFieldValues>,
> = {
  control: Control<TFieldValues>
  name: TName
  title: string
  description?: string
  addLabel: string
  /** Usado em `aria-label` da linha; sem rótulo visual (lista compacta). */
  itemLabel?: (index: number) => string
  defaultItem: FieldArray<TFieldValues, TName>
  emptyMessage?: string
  disabled?: boolean
  /** Default `true` — arrastar pelo grip (setas do teclado no handle). */
  reorderable?: boolean
  className?: string
  children: (args: RHFFieldArrayRenderArgs) => ReactNode
}

export function RHFFieldArray<
  TFieldValues extends FieldValues,
  TName extends ArrayPath<TFieldValues> = ArrayPath<TFieldValues>,
>({
  control,
  name,
  title,
  description,
  addLabel,
  itemLabel,
  defaultItem,
  emptyMessage = 'Nenhum item configurado.',
  disabled = false,
  reorderable = true,
  className,
  children,
}: RHFFieldArrayProps<TFieldValues, TName>) {
  const { fields, append, move, remove } = useFieldArray({
    control,
    name,
  })
  const dragFrom = useRef<number | null>(null)
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)

  const clearDrag = () => {
    dragFrom.current = null
    setDraggingIndex(null)
    setOverIndex(null)
  }

  const onHandleKeyDown = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    if (!reorderable || disabled) return
    if (event.key === 'ArrowUp' && index > 0) {
      event.preventDefault()
      move(index, index - 1)
    } else if (event.key === 'ArrowDown' && index < fields.length - 1) {
      event.preventDefault()
      move(index, index + 1)
    }
  }

  const onDragStart = (index: number, event: DragEvent<HTMLButtonElement>) => {
    if (!reorderable || disabled) {
      event.preventDefault()
      return
    }
    dragFrom.current = index
    setDraggingIndex(index)
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(index))
  }

  const onDragOver = (index: number, event: DragEvent<HTMLLIElement>) => {
    if (!reorderable || disabled || dragFrom.current === null) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    if (overIndex !== index) setOverIndex(index)
  }

  const onDrop = (index: number, event: DragEvent<HTMLLIElement>) => {
    event.preventDefault()
    const from = dragFrom.current
    clearDrag()
    if (from === null || from === index || disabled) return
    move(from, index)
  }

  return (
    <section className={cn('grid gap-2', className)}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-label font-medium text-foreground">{title}</h2>
          {description ? (
            <p className="mt-0.5 text-caption text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={disabled}
          onClick={() => append(defaultItem)}
        >
          <Plus />
          {addLabel}
        </Button>
      </div>

      {fields.length === 0 ? (
        <p className="text-caption text-muted-foreground">{emptyMessage}</p>
      ) : (
        <ul className="grid gap-1.5">
          {fields.map((field, index) => {
            const path = `${String(name)}.${index}`
            const rowLabel = itemLabel ? itemLabel(index) : `Item ${index + 1}`
            const isDragging = draggingIndex === index
            const isOver = overIndex === index && draggingIndex !== null && draggingIndex !== index

            return (
              <li
                key={field.id}
                aria-label={rowLabel}
                onDragOver={(event) => onDragOver(index, event)}
                onDrop={(event) => onDrop(index, event)}
                onDragLeave={() => {
                  if (overIndex === index) setOverIndex(null)
                }}
                className={cn(
                  // Modal = `card`; linha = `surface-inset` (entre card e a mesa).
                  'rounded-md border border-border bg-surface-inset p-2 text-foreground',
                  'transition-[opacity,transform,box-shadow,border-color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
                  isDragging && 'z-10 bg-card opacity-90 shadow-md motion-safe:scale-[0.98]',
                  isOver && 'border-ring bg-muted',
                )}
              >
                <div className="flex items-start gap-1.5">
                  {reorderable ? (
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      disabled={disabled}
                      draggable={!disabled}
                      aria-label={`Arrastar ${rowLabel}`}
                      title="Arrastar para reordenar"
                      className="mt-0.5 shrink-0 cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
                      onDragStart={(event) => onDragStart(index, event)}
                      onDragEnd={clearDrag}
                      onKeyDown={(event) => onHandleKeyDown(index, event)}
                    >
                      <GripVertical />
                    </Button>
                  ) : null}
                  <div className="min-w-0 flex-1">{children({ index, path, id: field.id })}</div>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    disabled={disabled}
                    aria-label={`Remover ${rowLabel}`}
                    className="mt-0.5 shrink-0 text-muted-foreground"
                    onClick={() => remove(index)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
