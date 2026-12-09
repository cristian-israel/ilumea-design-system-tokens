import { useCallback, useSyncExternalStore } from 'react'

import {
  getNativeNotificationPermission,
  notifyNative,
  requestNativeNotificationPermission,
  type NativeNotificationPermission,
  type NotifyNativeOptions,
} from './native-notifications'

const permissionListeners = new Set<() => void>()

function emitPermissionChange() {
  for (const listener of permissionListeners) listener()
}

/** Reavalia a permissão ao voltar para a aba: o usuário pode ter mudado no navegador. */
function subscribeNativePermission(onChange: () => void) {
  if (typeof window === 'undefined') return () => {}
  permissionListeners.add(onChange)
  window.addEventListener('focus', onChange)
  document.addEventListener('visibilitychange', onChange)
  return () => {
    permissionListeners.delete(onChange)
    window.removeEventListener('focus', onChange)
    document.removeEventListener('visibilitychange', onChange)
  }
}

export type UseNativeNotificationsResult = {
  supported: boolean
  permission: NativeNotificationPermission
  /** Chame a partir de clique do usuário. Atualiza `permission` ao concluir. */
  request: () => Promise<NativeNotificationPermission>
  /** Dispara só se permitido, `systemNotify !== false` e página fora de foco. */
  notify: (options: NotifyNativeOptions) => boolean
}

/**
 * Permissão e disparo de notificações do sistema. O kit não abre socket:
 * o host chama `notify` nos próprios listeners (mensagens, inbox, chat).
 */
export function useNativeNotifications(): UseNativeNotificationsResult {
  const permission = useSyncExternalStore(
    subscribeNativePermission,
    getNativeNotificationPermission,
    () => 'unsupported' as const,
  )

  const request = useCallback(async () => {
    const result = await requestNativeNotificationPermission()
    emitPermissionChange()
    return result
  }, [])

  const notify = useCallback((options: NotifyNativeOptions) => notifyNative(options), [])

  return {
    supported: permission !== 'unsupported',
    permission,
    request,
    notify,
  }
}
