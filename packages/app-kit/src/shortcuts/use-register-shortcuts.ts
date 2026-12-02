import { useEffect } from 'react'

import { useShortcutStore } from './store'
import type { Shortcut } from './types'

/** Registra atalhos enquanto o componente está montado. */
export function useRegisterShortcuts(shortcuts: Shortcut[]) {
  const register = useShortcutStore((state) => state.register)
  const unregister = useShortcutStore((state) => state.unregister)

  useEffect(() => {
    if (shortcuts.length === 0) return
    register(shortcuts)
    const ids = shortcuts.map((item) => item.id)
    return () => unregister(ids)
    // Intencional: re-registra quando a lista muda por id/keys.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [register, unregister, JSON.stringify(shortcuts.map((s) => ({ id: s.id, keys: s.keys, label: s.label })))])
}
