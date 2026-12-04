import { Button } from '@cristian-israel/ilumea_ui'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '../lib/cn'

export type StepperStep = {
  id: string
  label: string
  description?: string
}

export type StepperProps = {
  steps: StepperStep[]
  /** Índice 0-based do passo atual. */
  current: number
  onCurrentChange?: (index: number) => void
  /** Conteúdo do passo atual (host controla). */
  children?: ReactNode
  onNext?: () => void
  onBack?: () => void
  onFinish?: () => void
  nextLabel?: string
  backLabel?: string
  finishLabel?: string
  /** Desabilita avançar (validação do host). */
  nextDisabled?: boolean
  className?: string
}

/**
 * Casca multi-etapa Operate: indicadores + next/back.
 * Sem domínio — o host valida e renderiza o corpo.
 */
export function Stepper({
  steps,
  current,
  onCurrentChange,
  children,
  onNext,
  onBack,
  onFinish,
  nextLabel = 'Continuar',
  backLabel = 'Voltar',
  finishLabel = 'Concluir',
  nextDisabled = false,
  className,
}: StepperProps) {
  const last = steps.length - 1
  const safeCurrent = Math.min(Math.max(current, 0), Math.max(last, 0))
  const isFirst = safeCurrent <= 0
  const isLast = safeCurrent >= last

  const go = (index: number) => {
    if (index < 0 || index > last) return
    onCurrentChange?.(index)
  }

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      <ol className="flex flex-wrap gap-2" aria-label="Etapas">
        {steps.map((step, index) => {
          const done = index < safeCurrent
          const active = index === safeCurrent
          return (
            <li key={step.id} className="flex min-w-0 flex-1 basis-28 flex-col gap-1">
              <button
                type="button"
                className={cn(
                  'flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)]',
                  active
                    ? 'border-primary bg-primary-subtle text-primary'
                    : done
                      ? 'border-border bg-card text-foreground hover:bg-muted'
                      : 'border-border bg-card text-muted-foreground',
                )}
                aria-current={active ? 'step' : undefined}
                onClick={() => {
                  if (done || active) go(index)
                }}
              >
                <span
                  className={cn(
                    'flex size-6 shrink-0 items-center justify-center rounded-full text-caption font-medium',
                    active || done
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground',
                  )}
                >
                  {done ? <Check className="size-3.5" aria-hidden /> : index + 1}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-caption font-medium">{step.label}</span>
                  {step.description ? (
                    <span className="block truncate text-caption opacity-80">{step.description}</span>
                  ) : null}
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      {children ? <div className="min-h-0 flex-1">{children}</div> : null}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isFirst}
          onClick={() => {
            onBack?.()
            go(safeCurrent - 1)
          }}
        >
          {backLabel}
        </Button>
        {isLast ? (
          <Button type="button" disabled={nextDisabled} onClick={() => onFinish?.()}>
            {finishLabel}
          </Button>
        ) : (
          <Button
            type="button"
            disabled={nextDisabled}
            onClick={() => {
              onNext?.()
              go(safeCurrent + 1)
            }}
          >
            {nextLabel}
          </Button>
        )}
      </div>
    </div>
  )
}
