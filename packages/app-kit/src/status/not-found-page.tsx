import { ArrowLeft, Home } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { useOptionalPreloader } from '../preloader/preloader-provider'
import { StatusPage, type StatusPageLayout } from './status-page'

export type NotFoundPageProps = {
  /** Caminho não encontrado exibido na pílula (opcional). */
  path?: string
  /** Título curto (default: "Página não encontrada"). */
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
  /** Sobrescreve detecção automática de histórico (`window.history.length > 1`). */
  canGoBack?: boolean
  /**
   * Redireciona automaticamente para o início após N segundos sem interação do usuário.
   * Padrão: `10`. Passe `0` para desativar.
   */
  autoRedirectSeconds?: number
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

export function NotFoundPage({
  path,
  title = 'Página não encontrada',
  description = 'O endereço acessado não existe ou foi movido.',
  homeLabel = 'Ir para o início',
  backLabel = 'Voltar',
  onGoHome,
  onGoBack,
  canGoBack,
  autoRedirectSeconds = 10,
  layout = 'embedded',
  illustration,
  waitForPreloader = true,
  className,
}: NotFoundPageProps) {
  const preloader = useOptionalPreloader()
  const blockedByPreloader =
    waitForPreloader &&
    Boolean(preloader && (preloader.state === 'active' || preloader.state === 'error'))

  const enabled = autoRedirectSeconds > 0
  const [remaining, setRemaining] = useState<number | null>(enabled ? autoRedirectSeconds : null)
  const onGoHomeRef = useRef(onGoHome)
  onGoHomeRef.current = onGoHome

  useEffect(() => {
    setRemaining(enabled ? autoRedirectSeconds : null)
  }, [enabled, autoRedirectSeconds, path])

  // Contagem regressiva de 1s em 1s até redirecionar para o início (encerra ao sair da página ou clicar nas ações).
  useEffect(() => {
    if (!enabled || blockedByPreloader || remaining === null) return
    if (remaining <= 0) {
      onGoHomeRef.current()
      return
    }
    const timer = window.setTimeout(() => {
      setRemaining((current) => (current === null ? null : current - 1))
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [enabled, blockedByPreloader, remaining])

  const handleBack = () => {
    setRemaining(null)
    const canBack = canGoBack ?? hasBrowserHistory()
    if (canBack && onGoBack) {
      onGoBack()
      return
    }
    onGoHome()
  }

  const handleHome = () => {
    setRemaining(null)
    onGoHome()
  }

  const primaryLabel =
    remaining !== null && remaining > 0 ? `${homeLabel} (${remaining}s)` : homeLabel

  return (
    <StatusPage
      code={404}
      title={title}
      description={description}
      path={path}
      illustration={illustration}
      layout={layout}
      waitForPreloader={waitForPreloader}
      className={className}
      primaryAction={{
        label: primaryLabel,
        onClick: handleHome,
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
