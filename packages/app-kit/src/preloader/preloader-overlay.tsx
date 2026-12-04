import { Button } from '@cristian-israel/ilumea_ui'
import { AlertCircle, RotateCw } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '../lib/cn'
import type { PreloaderError, PreloaderState } from './types'

const KEYFRAMES_CSS = `
@keyframes ilumea-preloader-slide {
  0% { transform: translateX(-100%); }
  50% { transform: translateX(65%); }
  100% { transform: translateX(220%); }
}
@keyframes ilumea-preloader-breathe {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.88; transform: scale(0.97); }
}
@media (prefers-reduced-motion: reduce) {
  [data-ilumea-preloader-bar],
  [data-ilumea-preloader-mark] {
    animation: none !important;
  }
}
`

export function PreloaderOverlay({
  state,
  brand,
  brandName = 'Ilumea',
  message,
  error,
  onRetry,
}: {
  state: PreloaderState
  brand?: ReactNode
  brandName?: string
  message?: string
  error: PreloaderError | null
  onRetry?: () => void
}) {
  if (state === 'idle') return null

  const exiting = state === 'exiting'
  const isError = state === 'error'
  const initial = brandName.trim().slice(0, 1).toUpperCase() || 'I'

  const mark =
    brand ?? (
      <span
        data-ilumea-preloader-mark=""
        style={
          !isError && !exiting
            ? { animation: 'ilumea-preloader-breathe 2.2s var(--ease-out) infinite' }
            : undefined
        }
        className="flex size-12 items-center justify-center rounded-xl bg-primary font-heading text-title font-semibold text-primary-foreground shadow-sm"
      >
        {initial}
      </span>
    )

  return (
    <div
      data-preloader-state={state}
      className={cn(
        'fixed inset-0 z-50 flex flex-col items-center justify-center bg-background px-6 text-foreground transition-opacity duration-[var(--duration-base)] ease-[var(--ease-out)]',
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100',
      )}
    >
      <style>{KEYFRAMES_CSS}</style>

      {isError ? (
        <div
          role="alert"
          className="flex w-full max-w-sm flex-col items-center gap-4 rounded-xl border border-border bg-card p-6 text-center shadow-sm"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-destructive-subtle text-destructive-subtle-foreground">
            <AlertCircle className="size-5" aria-hidden />
          </span>
          <div className="grid gap-1">
            <p className="font-heading text-body font-medium text-foreground">
              {error?.isTimeout ? 'Tempo limite excedido' : 'Não foi possível carregar'}
            </p>
            <p className="text-caption text-muted-foreground">
              {error?.message ?? 'Ocorreu um problema ao inicializar a aplicação.'}
            </p>
          </div>
          {onRetry ? (
            <Button type="button" size="sm" onClick={onRetry} autoFocus>
              <RotateCw />
              Tentar novamente
            </Button>
          ) : null}
        </div>
      ) : (
        <div
          role="status"
          aria-live="polite"
          aria-busy={state === 'active'}
          className="flex flex-col items-center gap-5 text-center"
        >
          <div className="flex flex-col items-center gap-2.5">
            {mark}
            <span className="font-heading text-body font-semibold tracking-tight text-foreground">
              {brandName}
            </span>
          </div>

          <div
            className="h-1 w-36 overflow-hidden rounded-full bg-muted"
            aria-hidden
          >
            <div
              data-ilumea-preloader-bar=""
              style={{ animation: 'ilumea-preloader-slide 1.5s var(--ease-out) infinite' }}
              className="h-full w-1/2 rounded-full bg-primary motion-reduce:mx-auto"
            />
          </div>

          <p className="min-h-4 text-caption text-muted-foreground">
            {message ?? 'Conferindo autenticação...'}
          </p>
        </div>
      )}
    </div>
  )
}
