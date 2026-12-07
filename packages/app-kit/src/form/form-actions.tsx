import { Button } from '@cristian-israel/ilumea_ui'
import type { ReactNode } from 'react'

import { cn } from '../lib/cn'

export type FormMode = 'create' | 'edit'

export type FormActionsProps = {
  busy?: boolean
  mode?: FormMode
  submitLabel?: string
  cancelLabel?: string
  clearLabel?: string
  showCancel?: boolean
  showClear?: boolean
  onCancel?: () => void
  onClear?: () => void
  /** Se omitido, o submit fica type="submit" no form pai. */
  onSubmit?: () => void | Promise<void>
  className?: string
  children?: ReactNode
}

function defaultSubmitLabel(mode?: FormMode): string {
  if (mode === 'create') return 'Criar'
  if (mode === 'edit') return 'Salvar'
  return 'Salvar'
}

/** Única fileira de gerenciamento — o adapter do host embute no footer. */
export function FormActions({
  busy,
  mode,
  submitLabel,
  cancelLabel = 'Cancelar',
  clearLabel = 'Limpar',
  showCancel = true,
  showClear = true,
  onCancel,
  onClear,
  onSubmit,
  className,
  children,
}: FormActionsProps) {
  const label = submitLabel ?? defaultSubmitLabel(mode)

  return (
    <div className={cn('flex flex-wrap items-center justify-end gap-2 p-1 -m-1', className)}>
      {children}
      {showCancel && onCancel ? (
        <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>
          {cancelLabel}
        </Button>
      ) : null}
      {showClear && onClear ? (
        <Button type="button" variant="destructive" disabled={busy} onClick={onClear}>
          {clearLabel}
        </Button>
      ) : null}
      <Button
        type={onSubmit ? 'button' : 'submit'}
        disabled={busy}
        onClick={onSubmit}
      >
        {busy ? 'Salvando…' : label}
      </Button>
    </div>
  )
}
