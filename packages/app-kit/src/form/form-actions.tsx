import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@cristian-israel/ilumea_ui'
import { Link2 } from 'lucide-react'
import type { ReactNode } from 'react'

import type { ToolbarDependency } from '../data-table/types'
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
  /** Menu de dependências (somente ícone Link2) na mesma fileira do rodapé. */
  dependencies?: ToolbarDependency[]
  className?: string
  children?: ReactNode
}

function defaultSubmitLabel(mode?: FormMode): string {
  if (mode === 'create') return 'Criar'
  if (mode === 'edit') return 'Salvar'
  return 'Salvar'
}

function FormDependenciesButton({
  items,
  disabled,
}: {
  items: ToolbarDependency[]
  disabled?: boolean
}) {
  const enabledItems = items.filter((item) => !item.disabled)
  const allDisabled = Boolean(disabled) || enabledItems.length === 0

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Dependências"
              disabled={allDisabled}
            >
              <Link2 className="size-4" aria-hidden />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>Dependências</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end">
        {items.map((item) => (
          <DropdownMenuItem
            key={item.id}
            disabled={item.disabled}
            onSelect={() => item.onClick()}
          >
            {item.label}
          </DropdownMenuItem>
        ))}
        {enabledItems.length > 1 ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => {
                for (const item of enabledItems) item.onClick()
              }}
            >
              Recarregar todas
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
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
  dependencies,
  className,
  children,
}: FormActionsProps) {
  const label = submitLabel ?? defaultSubmitLabel(mode)

  return (
    <div className={cn('flex flex-wrap items-center justify-end gap-2 p-1 -m-1', className)}>
      {dependencies && dependencies.length > 0 ? (
        <FormDependenciesButton items={dependencies} disabled={busy} />
      ) : null}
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
