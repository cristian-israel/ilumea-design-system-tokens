import { Button } from '@ilumea/ui'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  type ArrayPath,
  type Control,
  type FieldArray,
  type FieldValues,
  useFieldArray,
} from 'react-hook-form'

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
  itemLabel?: (index: number) => string
  defaultItem: FieldArray<TFieldValues, TName>
  emptyMessage?: string
  disabled?: boolean
  /** Default `true` — botões subir/descer */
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

  return (
    <section className={className ? `grid gap-3 ${className}` : 'grid gap-3'}>
      <div className="flex items-start justify-between gap-3">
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
        <ul className="divide-y divide-border border-y border-border">
          {fields.map((field, index) => {
            const path = `${String(name)}.${index}`
            return (
              <li key={field.id} className="grid gap-3 py-3 first:pt-3 last:pb-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-caption text-muted-foreground">
                    {itemLabel ? itemLabel(index) : `Item ${index + 1}`}
                  </span>
                  <div className="flex shrink-0 items-center gap-0.5">
                    {reorderable ? (
                      <>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          disabled={disabled || index === 0}
                          aria-label="Mover para cima"
                          onClick={() => move(index, index - 1)}
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          disabled={disabled || index >= fields.length - 1}
                          aria-label="Mover para baixo"
                          onClick={() => move(index, index + 1)}
                        >
                          <ArrowDown />
                        </Button>
                      </>
                    ) : null}
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      disabled={disabled}
                      aria-label="Remover"
                      onClick={() => remove(index)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
                {children({ index, path, id: field.id })}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
