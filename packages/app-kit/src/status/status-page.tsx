import { Button } from '@cristian-israel/ilumea_ui'
import type { ReactNode } from 'react'

import { cn } from '../lib/cn'
import { useOptionalPreloader } from '../preloader/preloader-provider'

export type StatusPageLayout = 'embedded' | 'fullscreen'

export type StatusPageAction = {
  label: string
  onClick: () => void
  icon?: ReactNode
}

export type StatusPageProps = {
  /** Código numérico/curto exibido como elemento de destaque (ex.: 404, 403, 500). */
  code: string | number
  /** Título curto e direto. */
  title: string
  /** Explicação concisa do ocorrido. */
  description: string
  /** Caminho/recurso opcional exibido em pílula truncável. */
  path?: string
  /** Ilustração/emblema customizado (sobrescreve o emblema padrão do código). */
  illustration?: ReactNode
  /** Ação principal (Botão default / primary). */
  primaryAction?: StatusPageAction
  /** Ação secundária (Botão secondary). */
  secondaryAction?: StatusPageAction
  /** `embedded` ocupa só a área de conteúdo; `fullscreen` ocupa a tela toda fora do shell. */
  layout?: StatusPageLayout
  /**
   * Quando `true` (padrão) e dentro de `PreloaderProvider`, aguarda o preloader liberar
   * antes de renderizar (evita flash de 404 durante carregamento de auth/permissões).
   */
  waitForPreloader?: boolean
  className?: string
}

const ORBIT_KEYFRAMES = `
@keyframes ilumea-status-orbit {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  [data-ilumea-status-orbit] {
    animation: none !important;
  }
}
`

function DefaultCodeEmblem({ code }: { code: string | number }) {
  return (
    <div className="relative flex items-center justify-center py-1" aria-hidden>
      <svg
        viewBox="0 0 220 92"
        className="h-24 w-56 overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Órbita sutil em torno do código */}
        <ellipse
          cx="110"
          cy="46"
          rx="96"
          ry="34"
          stroke="var(--primary)"
          strokeOpacity="0.32"
          strokeWidth="1.25"
          strokeDasharray="4 4"
        />
        <g
          data-ilumea-status-orbit=""
          style={{
            transformOrigin: '110px 46px',
            animation: 'ilumea-status-orbit 14s linear infinite',
          }}
        >
          <circle cx="206" cy="46" r="8" fill="var(--primary)" fillOpacity="0.2" />
          <circle cx="206" cy="46" r="3.5" fill="var(--primary)" />
        </g>
        <text
          x="110"
          y="58"
          textAnchor="middle"
          fill="currentColor"
          className="font-heading text-[48px] font-semibold tracking-tight tabular-nums"
        >
          {code}
        </text>
      </svg>
    </div>
  )
}

/**
 * Página genérica de status/erro reutilizável (404, 403, 500...).
 * Sem acoplamento a router ou regras de negócio.
 */
export function StatusPage({
  code,
  title,
  description,
  path,
  illustration,
  primaryAction,
  secondaryAction,
  layout = 'embedded',
  waitForPreloader = true,
  className,
}: StatusPageProps) {
  const preloader = useOptionalPreloader()

  if (waitForPreloader && preloader && (preloader.state === 'active' || preloader.state === 'error')) {
    return null
  }

  return (
    <section
      aria-labelledby="ilumea-status-title"
      className={cn(
        'relative flex w-full items-center justify-center overflow-hidden p-4',
        layout === 'fullscreen'
          ? 'min-h-dvh bg-background p-6 text-foreground'
          : 'my-auto flex-1',
        className,
      )}
    >
      <style>{ORBIT_KEYFRAMES}</style>

      {/* Grade geométrica sutil + brilho suave derivado de --primary (baixa opacidade) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="ilumea-status-grid"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="var(--primary)"
                strokeOpacity="0.08"
                strokeWidth="1"
              />
            </pattern>
            <radialGradient id="ilumea-status-fade" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
            <mask id="ilumea-status-mask">
              <rect width="100%" height="100%" fill="url(#ilumea-status-fade)" />
            </mask>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill="url(#ilumea-status-grid)"
            mask="url(#ilumea-status-mask)"
          />
        </svg>
        <div
          className="absolute top-1/2 left-1/2 size-80 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.09] blur-3xl dark:opacity-[0.14]"
          style={{ background: 'var(--primary)' }}
        />
      </div>

      {/* Painel de vidro fosco centralizado */}
      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-5 rounded-2xl border border-border bg-card/85 px-6 py-8 text-center shadow-md backdrop-blur-md dark:bg-card/90 sm:px-8">
        <div className="text-foreground">
          {illustration ?? <DefaultCodeEmblem code={code} />}
        </div>

        <div className="grid w-full min-w-0 gap-2">
          <h1
            id="ilumea-status-title"
            className="font-heading text-title font-semibold tracking-tight text-foreground"
          >
            {title}
          </h1>
          <p className="text-body text-muted-foreground">{description}</p>
        </div>

        {path ? (
          <div className="flex w-full min-w-0 justify-center">
            <code
              title={path}
              className="max-w-full truncate rounded-md border border-border bg-muted px-2.5 py-1 font-mono text-caption text-muted-foreground"
            >
              {path}
            </code>
          </div>
        ) : null}

        {primaryAction || secondaryAction ? (
          <div className="flex w-full flex-col-reverse items-center justify-center gap-2 pt-1 sm:w-auto sm:flex-row">
            {secondaryAction ? (
              <Button
                type="button"
                variant="secondary"
                className="w-full sm:w-auto"
                onClick={secondaryAction.onClick}
              >
                {secondaryAction.icon}
                {secondaryAction.label}
              </Button>
            ) : null}
            {primaryAction ? (
              <Button
                type="button"
                variant="default"
                className="w-full sm:w-auto"
                onClick={primaryAction.onClick}
              >
                {primaryAction.icon}
                {primaryAction.label}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}
