/** Permissão de notificações do sistema (Web Notifications API). */
export type NativeNotificationPermission = 'granted' | 'denied' | 'default' | 'unsupported'

export type NotifyNativeOptions = {
  title: string
  body?: string | null
  /** Mesmo tag substitui a notificação anterior do sistema (ex.: uma por sala). */
  tag?: string
  /**
   * Default `true`. Passe `false` para um caso específico que não deve notificar
   * fora do site. Não altera a permissão do navegador.
   */
  systemNotify?: boolean
  /** Chamado ao clicar na notificação. A janela é focada antes do callback. */
  onClick?: () => void
}

/** Suporte do navegador à Notification API (inclui contexto seguro e constructor disponível). */
export function isNativeNotificationSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.Notification === 'function'
}

export function getNativeNotificationPermission(): NativeNotificationPermission {
  if (!isNativeNotificationSupported()) return 'unsupported'
  return window.Notification.permission
}

/**
 * Pede permissão ao navegador. Precisa ser disparada por ação do usuário (clique),
 * senão o navegador pode bloquear o pedido.
 */
export async function requestNativeNotificationPermission(): Promise<NativeNotificationPermission> {
  if (!isNativeNotificationSupported()) return 'unsupported'
  if (window.Notification.permission !== 'default') return window.Notification.permission
  try {
    return await window.Notification.requestPermission()
  } catch {
    return getNativeNotificationPermission()
  }
}

/** Verdadeiro quando a aba está oculta ou o foco saiu da página. */
export function isPageOutOfFocus(): boolean {
  if (typeof document === 'undefined') return false
  return document.hidden || !document.hasFocus()
}

/**
 * Emite notificação do sistema somente quando: `systemNotify !== false`, o navegador
 * suporta, a permissão está concedida e a página está fora de foco.
 * Retorna `true` quando a notificação foi criada.
 */
export function notifyNative({
  title,
  body,
  tag,
  systemNotify = true,
  onClick,
}: NotifyNativeOptions): boolean {
  if (!systemNotify) return false
  if (getNativeNotificationPermission() !== 'granted') return false
  if (!isPageOutOfFocus()) return false

  try {
    const notification = new window.Notification(title, {
      body: body ?? undefined,
      tag,
    })
    notification.onclick = () => {
      window.focus()
      onClick?.()
      notification.close()
    }
    return true
  } catch {
    // Alguns navegadores (ex.: Android) exigem service worker e lançam no constructor.
    return false
  }
}
