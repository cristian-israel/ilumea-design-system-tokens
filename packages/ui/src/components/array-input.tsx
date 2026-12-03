import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react'

import { cn } from '../lib/cn'
import { Button } from './button'
import { Input } from './input'

export type ArrayInputVariant = 'chips' | 'list'

type BaseArrayInputProps = {
  id?: string
  placeholder?: string
  disabled?: boolean
  className?: string
  variant?: ArrayInputVariant
  /** Permite valores repetidos (padrão: false). */
  allowDuplicates?: boolean
  /** Divide valores por vírgula ao digitar ou colar (padrão: true). */
  splitOnComma?: boolean
  /** Exibe botões de subir/descer no modo `list` (padrão: false). */
  reorderable?: boolean
  'aria-invalid'?: boolean | 'true' | 'false'
  'aria-describedby'?: string
}

export type TextArrayInputProps = BaseArrayInputProps & {
  valueType?: 'text'
  value: string[]
  onChange: (value: string[]) => void
}

export type NumberArrayInputProps = BaseArrayInputProps & {
  valueType: 'number'
  value: number[]
  onChange: (value: number[]) => void
}

export type ArrayInputProps = TextArrayInputProps | NumberArrayInputProps

function formatDisplayValue(item: string | number, isNumber: boolean): string {
  if (isNumber && typeof item === 'number' && Number.isFinite(item)) {
    return item.toLocaleString('pt-BR', { useGrouping: false })
  }
  return String(item)
}

export function ArrayInput(props: ArrayInputProps) {
  const {
    id,
    placeholder,
    disabled = false,
    className,
    variant = 'chips',
    allowDuplicates = false,
    splitOnComma = true,
    reorderable = false,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
  } = props

  const isNumber = props.valueType === 'number'
  const items = props.value ?? []
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const defaultPlaceholder =
    placeholder ?? (isNumber ? 'Digite um número e pressione Enter…' : 'Digite e pressione Enter…')

  const commitTokens = (rawTokens: string[]) => {
    const cleaned = rawTokens.map((token) => token.trim()).filter((token) => token.length > 0)
    if (cleaned.length === 0) return false

    if (isNumber) {
      const current = props.value ?? []
      const next = [...current]
      let changed = false

      for (const token of cleaned) {
        const normalized = token.replace(',', '.')
        const parsed = Number(normalized)
        if (!Number.isFinite(parsed)) continue
        if (!allowDuplicates && next.includes(parsed)) continue
        next.push(parsed)
        changed = true
      }

      if (changed) props.onChange(next)
      return changed
    }

    const current = props.value ?? []
    const next = [...current]
    let changed = false

    for (const token of cleaned) {
      if (!allowDuplicates && next.includes(token)) continue
      next.push(token)
      changed = true
    }

    if (changed) props.onChange(next)
    return changed
  }

  const handleAdd = () => {
    if (disabled || !draft.trim()) return
    const tokens = splitOnComma ? draft.split(/[\n,;]+/) : [draft]
    commitTokens(tokens)
    setDraft('')
    inputRef.current?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || (splitOnComma && event.key === ',')) {
      event.preventDefault()
      handleAdd()
    }
  }

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    if (!splitOnComma || disabled) return
    const text = event.clipboardData.getData('text')
    if (!/[\n,;]/.test(text)) return
    event.preventDefault()
    commitTokens(text.split(/[\n,;]+/))
  }

  const removeAt = (index: number) => {
    if (disabled) return
    if (isNumber) {
      props.onChange(props.value.filter((_, idx) => idx !== index))
    } else {
      props.onChange(props.value.filter((_, idx) => idx !== index))
    }
  }

  const editAt = (index: number) => {
    if (disabled) return
    const target = items[index]
    if (target === undefined) return
    setDraft(formatDisplayValue(target, isNumber))
    removeAt(index)
    inputRef.current?.focus()
  }

  const moveItem = (from: number, to: number) => {
    if (disabled || to < 0 || to >= items.length) return
    if (isNumber) {
      const next = [...props.value]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      props.onChange(next)
    } else {
      const next = [...props.value]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      props.onChange(next)
    }
  }

  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      <div className="flex items-center gap-2">
        <Input
          ref={inputRef}
          id={id}
          type="text"
          inputMode={isNumber ? 'decimal' : 'text'}
          value={draft}
          disabled={disabled}
          placeholder={defaultPlaceholder}
          autoComplete="off"
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          onChange={(event) => {
            const raw = event.target.value
            setDraft(isNumber ? raw.replace(/[^\d.,-]/g, '') : raw)
          }}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
        />
        <Button
          type="button"
          variant="default"
          size="icon"
          disabled={disabled || !draft.trim()}
          aria-label="Adicionar item"
          onClick={handleAdd}
        >
          <Plus aria-hidden />
        </Button>
      </div>

      {items.length > 0 ? (
        variant === 'chips' ? (
          <div
            className={cn(
              'flex max-h-40 flex-wrap items-center gap-1.5 overflow-y-auto rounded-md border border-border bg-muted/40 p-2',
              disabled && 'opacity-60',
            )}
          >
            {items.map((item, index) => {
              const label = formatDisplayValue(item, isNumber)
              return (
                <span
                  key={`${String(item)}-${index}`}
                  className={cn(
                    'inline-flex max-w-full items-center gap-1 rounded-md border border-border bg-card py-0.5 pr-1 pl-2 text-caption text-foreground',
                    isNumber && 'tabular-nums',
                  )}
                >
                  <button
                    type="button"
                    disabled={disabled}
                    aria-label={`Editar ${label}`}
                    className="max-w-56 truncate text-left outline-none hover:text-primary focus-visible:underline disabled:pointer-events-none"
                    onClick={() => editAt(index)}
                  >
                    {label}
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    disabled={disabled}
                    aria-label={`Remover ${label}`}
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => removeAt(index)}
                  >
                    <X aria-hidden />
                  </Button>
                </span>
              )
            })}
          </div>
        ) : (
          <div
            className={cn(
              'flex max-h-56 flex-col gap-1 overflow-y-auto rounded-md border border-border bg-muted/30 p-1.5',
              disabled && 'opacity-60',
            )}
          >
            {items.map((item, index) => {
              const label = formatDisplayValue(item, isNumber)
              return (
                <div
                  key={`${String(item)}-${index}`}
                  className={cn(
                    'flex min-w-0 items-center gap-1.5 rounded-md border border-transparent bg-card px-2.5 py-1 text-caption transition-colors hover:border-border',
                    isNumber && 'tabular-nums',
                  )}
                >
                  <span className="min-w-0 flex-1 truncate text-foreground">{label}</span>
                  <div className="flex shrink-0 items-center gap-0.5">
                    {reorderable ? (
                      <>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          disabled={disabled || index === 0}
                          aria-label={`Mover ${label} para cima`}
                          className="text-muted-foreground"
                          onClick={() => moveItem(index, index - 1)}
                        >
                          <ArrowUp aria-hidden />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          disabled={disabled || index === items.length - 1}
                          aria-label={`Mover ${label} para baixo`}
                          className="text-muted-foreground"
                          onClick={() => moveItem(index, index + 1)}
                        >
                          <ArrowDown aria-hidden />
                        </Button>
                      </>
                    ) : null}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      disabled={disabled}
                      aria-label={`Editar ${label}`}
                      className="text-muted-foreground hover:text-foreground"
                      onClick={() => editAt(index)}
                    >
                      <Pencil aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      disabled={disabled}
                      aria-label={`Remover ${label}`}
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => removeAt(index)}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )
      ) : null}
    </div>
  )
}

