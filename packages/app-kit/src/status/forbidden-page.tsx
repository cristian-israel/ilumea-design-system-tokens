import { ArrowLeft, Home } from 'lucide-react'
import type { ReactNode } from 'react'

import { StatusPage, type StatusPageLayout } from './status-page'

export type ForbiddenPageProps = {
  /** Caminho negado exibido na pílula (opcional). */
  path?: string
  /** Título curto (default: "Acesso negado"). */
  title?: string
  /** Explicação curta. */
  description?: string
  /** Texto do botão principal (default: "Ir para o início"). */
  homeLabel?: string
  /** Texto do botão secundário (default: "Voltar"). */
  backLabel?: string
  /** Ação principal — navegação para o início injetada pelo app. */
  onGoHome: () => void
  /**
   * Ação secundária — voltar no histórico.
   * Quando omitida ou sem histórico navegável, cai automaticamente em `onGoHome`.
   */
  onGoBack?: () => void
  /** Sobrescreve detecção automática de histórico. */
  canGoBack?: boolean
  /** `embedded` (dentro do shell) ou `fullscreen` (fora do shell). */
  layout?: StatusPageLayout
  /** Ilustração customizada opcional. */
  illustration?: ReactNode
  /** Aguarda preloader quando dentro de `PreloaderProvider` (default: `true`). */
  waitForPreloader?: boolean
  className?: string
}

function hasBrowserHistory() {
  if (typeof window === 'undefined') return false
  const idx = window.history.state?.idx
  if (typeof idx === 'number') return idx > 0
  return window.history.length > 1
}

export function ForbiddenPage({
  path,
  title = 'Acesso negado',
  description = 'Você não tem permissão para acessar esta página.',
  homeLabel = 'Ir para o início',
  backLabel = 'Voltar',
  onGoHome,
  onGoBack,
  canGoBack,
  layout = 'embedded',
  illustration,
  waitForPreloader = true,
  className,
}: ForbiddenPageProps) {
  const handleBack = () => {
    const canBack = canGoBack ?? hasBrowserHistory()
    if (canBack && onGoBack) {
      onGoBack()
      return
    }
    onGoHome()
  }

  return (
    <StatusPage
      code={403}
      title={title}
      description={description}
      path={path}
      illustration={illustration}
      layout={layout}
      waitForPreloader={waitForPreloader}
      className={className}
      primaryAction={{
        label: homeLabel,
        onClick: onGoHome,
        icon: <Home aria-hidden />,
      }}
      secondaryAction={{
        label: backLabel,
        onClick: handleBack,
        icon: <ArrowLeft aria-hidden />,
      }}
    />
  )
}
