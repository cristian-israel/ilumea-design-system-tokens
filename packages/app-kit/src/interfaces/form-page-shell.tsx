import { Button, iconClassName } from '@cristian-israel/ilumea_ui'
import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'

import { FormActions, type FormActionsProps } from '../form/form-actions'
import { FormBody, type FormCols } from '../form/form-body'
import { cn } from '../lib/cn'

export type FormPageShellProps = {
  title: ReactNode
  description?: ReactNode
  /** Path da lista (voltar). */
  listPath: string
  children: ReactNode
  cols?: FormCols
  /** Preferir `actions` — única fileira de gerenciamento. */
  actions?: FormActionsProps
  /** @deprecated use `actions` */
  footer?: ReactNode
  className?: string
}

/** Adapter página: voltar + FormBody + FormActions. */
export function FormPageShell({
  title,
  description,
  listPath,
  children,
  cols = 1,
  actions,
  footer,
  className,
}: FormPageShellProps) {
  const navigate = useNavigate()

  return (
    <div className={cn('mx-auto flex w-full flex-col gap-4', className)}>
      <div className="flex items-start gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Voltar"
          data-ilumea-href={listPath}
          onClick={() => navigate(listPath)}
        >
          <ArrowLeft className={iconClassName.sm} aria-hidden />
        </Button>
        <div className="min-w-0">
          <h1 className="font-heading text-title font-medium text-foreground">{title}</h1>
          {description ? (
            <p className="mt-1 text-body text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </div>
      <FormBody cols={cols}>{children}</FormBody>
      {actions ? <FormActions {...actions} /> : null}
      {!actions && footer ? (
        <div className="flex flex-wrap items-center justify-end gap-2">{footer}</div>
      ) : null}
    </div>
  )
}
