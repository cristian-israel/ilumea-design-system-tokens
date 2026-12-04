import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@cristian-israel/ilumea_ui'
import { useMemo } from 'react'

import { formatShortcutKeys } from './parse-keys'
import { useShortcutStore } from './store'

export function CommandPalette({ can }: { can?: (permission: string) => boolean }) {
  const open = useShortcutStore((state) => state.paletteOpen)
  const setOpen = useShortcutStore((state) => state.setPaletteOpen)
  const catalog = useShortcutStore((state) => state.shortcuts)
  const scopes = useShortcutStore((state) => state.activeScopes)
  const listActive = useShortcutStore((state) => state.listActive)

  const shortcuts = useMemo(() => listActive(can), [listActive, can, catalog, scopes])

  const groups = useMemo(() => {
    const map = new Map<string, typeof shortcuts>()
    for (const shortcut of shortcuts) {
      const group = shortcut.group ?? 'Geral'
      const list = map.get(group) ?? []
      list.push(shortcut)
      map.set(group, list)
    }
    return [...map.entries()]
  }, [shortcuts])

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Paleta de comandos">
      <Command
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false)
        }}
      >
        <CommandInput placeholder="Buscar comando…" />
        <CommandList>
          <CommandEmpty>Nenhum comando encontrado</CommandEmpty>
          {groups.map(([group, items]) => (
            <CommandGroup key={group} heading={group}>
              {items.map((shortcut) => (
                <CommandItem
                  key={shortcut.id}
                  value={`${shortcut.label} ${shortcut.keys}`}
                  onSelect={() => {
                    setOpen(false)
                    shortcut.run()
                  }}
                >
                  <span className="min-w-0 flex-1 truncate">{shortcut.label}</span>
                  <CommandShortcut>{formatShortcutKeys(shortcut.keys)}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
