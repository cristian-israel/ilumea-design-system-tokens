import { create } from 'zustand'

import type { Shortcut } from './types'

type ShortcutStore = {
  shortcuts: Record<string, Shortcut>
  activeScopes: string[]
  paletteOpen: boolean
  helpOpen: boolean
  register: (shortcut: Shortcut | Shortcut[]) => void
  unregister: (id: string | string[]) => void
  setActiveScopes: (scopes: string[]) => void
  setPaletteOpen: (open: boolean) => void
  setHelpOpen: (open: boolean) => void
  listActive: (can?: (permission: string) => boolean) => Shortcut[]
}

export const useShortcutStore = create<ShortcutStore>((set, get) => ({
  shortcuts: {},
  activeScopes: ['global'],
  paletteOpen: false,
  helpOpen: false,
  register: (input) => {
    const list = Array.isArray(input) ? input : [input]
    set((state) => {
      const next = { ...state.shortcuts }
      for (const shortcut of list) {
        next[shortcut.id] = {
          ...shortcut,
          scope: shortcut.scope ?? 'global',
          group: shortcut.group ?? 'Geral',
        }
      }
      return { shortcuts: next }
    })
  },
  unregister: (input) => {
    const ids = Array.isArray(input) ? input : [input]
    set((state) => {
      const next = { ...state.shortcuts }
      for (const id of ids) delete next[id]
      return { shortcuts: next }
    })
  },
  setActiveScopes: (scopes) => set({ activeScopes: scopes.length ? scopes : ['global'] }),
  setPaletteOpen: (open) => set({ paletteOpen: open }),
  setHelpOpen: (open) => set({ helpOpen: open }),
  listActive: (can) => {
    const { shortcuts, activeScopes } = get()
    const scopes = new Set(activeScopes)
    return Object.values(shortcuts)
      .filter((shortcut) => scopes.has(shortcut.scope ?? 'global'))
      .filter((shortcut) => !shortcut.permission || (can ? can(shortcut.permission) : true))
      .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'))
  },
}))
