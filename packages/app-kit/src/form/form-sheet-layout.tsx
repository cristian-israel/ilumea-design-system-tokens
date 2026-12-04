import type { ReactNode } from 'react'

import { FormActions, type FormActionsProps } from './form-actions'
import { FormBody, type FormCols } from './form-body'

export type FormSheetLayoutProps = {
  children: ReactNode
  cols?: FormCols
  actions: FormActionsProps
}

/** Adapter sheet: FormBody + FormActions no rodapé do sheet. */
export function FormSheetLayout({ children, cols = 1, actions }: FormSheetLayoutProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="min-h-0 flex-1 overflow-y-auto px-1 py-0.5">
        <FormBody cols={cols} className="max-w-none">
          {children}
        </FormBody>
      </div>
      <FormActions {...actions} />
    </div>
  )
}
