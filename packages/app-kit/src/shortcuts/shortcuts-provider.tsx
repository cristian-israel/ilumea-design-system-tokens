import { useEffect, type ReactNode } from 'react'

import { CommandPalette } from './command-palette'
import { bindShortcutHotkeys } from './hotkeys'
import { ShortcutsHelp } from './shortcuts-help'
import { useShortcutStore } from './store'
import type { Shortcut } from './types'

export type ShortcutsProviderProps = {
  children: ReactNode
  can?: (permission: string) => boolean
  /** Alternar sidebar desktop. Sem callback, o atalho built-in não registra. */
  onToggleSidebar?: () => void
  /** Escopos ativos além de `global`. */
  activeScopes?: string[]
}

const BUILTIN_PALETTE = 'builtin:palette'
const BUILTIN_HELP = 'builtin:help'
const BUILTIN_SIDEBAR = 'builtin:sidebar'

export function ShortcutsProvider({
  children,
  can,
  onToggleSidebar,
  activeScopes = ['global'],
}: ShortcutsProviderProps) {
  const register = useShortcutStore((state) => state.register)
  const unregister = useShortcutStore((state) => state.unregister)
  const setActiveScopes = useShortcutStore((state) => state.setActiveScopes)
  const setPaletteOpen = useShortcutStore((state) => state.setPaletteOpen)
  const setHelpOpen = useShortcutStore((state) => state.setHelpOpen)

  useEffect(() => {
    setActiveScopes(activeScopes.includes('global') ? activeScopes : ['global', ...activeScopes])
  }, [activeScopes, setActiveScopes])

  useEffect(() => {
    const builtins: Shortcut[] = [
      {
        id: BUILTIN_PALETTE,
        keys: 'mod+k',
        label: 'Abrir paleta de comandos',
        group: 'Sistema',
        allowInInput: true,
        run: () => setPaletteOpen(true),
      },
      {
        id: BUILTIN_HELP,
        keys: 'shift+?',
        label: 'Ajuda de atalhos',
        group: 'Sistema',
        run: () => setHelpOpen(true),
      },
    ]
    if (onToggleSidebar) {
      builtins.push({
        id: BUILTIN_SIDEBAR,
        keys: 'mod+b',
        label: 'Alternar menu lateral',
        group: 'Sistema',
        run: onToggleSidebar,
      })
    }
    register(builtins)
    return () => unregister(builtins.map((item) => item.id))
  }, [onToggleSidebar, register, unregister, setHelpOpen, setPaletteOpen])

  useEffect(() => bindShortcutHotkeys({ can }), [can])

  return (
    <>
      {children}
      <CommandPalette can={can} />
      <ShortcutsHelp can={can} />
    </>
  )
}
