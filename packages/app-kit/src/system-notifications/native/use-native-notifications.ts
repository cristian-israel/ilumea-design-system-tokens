import { usePreferencesStore } from '@cristian-israel/ilumea_ui'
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
  /** Preferência local do usuário (default `true`). Quando `false`, `notify` não dispara. */
  enabled: boolean
  /** Liga ou desliga as notificações do sistema neste navegador (sem revogar permissão do SO). */
  setEnabled: (next: boolean) => void
  /** Chame a partir de clique do usuário. Atualiza `permission` ao concluir. */
  request: () => Promise<NativeNotificationPermission>
  /** Dispara só se permitido, `enabled`, `systemNotify !== false` e página fora de foco. */
  notify: (options: NotifyNativeOptions) => boolean
}

/**
 * Permissão, preferência local e disparo de notificações do sistema.
 * O kit não abre socket: o host chama `notify` nos próprios listeners (mensagens, inbox, chat).
 */
export function useNativeNotifications(): UseNativeNotificationsResult {
  const permission = useSyncExternalStore(
    subscribeNativePermission,
    getNativeNotificationPermission,
    () => 'unsupported' as const,
  )
  const enabled = usePreferencesStore((state) => state.preferences.systemNotifications)
  const setPreferences = usePreferencesStore((state) => state.setPreferences)

  const setEnabled = useCallback(
    (next: boolean) => {
      setPreferences({ systemNotifications: next })
    },
    [setPreferences],
  )

  const request = useCallback(async () => {
    const result = await requestNativeNotificationPermission()
    emitPermissionChange()
    if (result === 'granted') {
      setPreferences({ systemNotifications: true })
    }
    return result
  }, [setPreferences])

  const notify = useCallback((options: NotifyNativeOptions) => {
    if (!usePreferencesStore.getState().preferences.systemNotifications) return false
    return notifyNative(options)
  }, [])

  return {
    supported: permission !== 'unsupported',
    permission,
    enabled,
    setEnabled,
    request,
    notify,
  }
}
