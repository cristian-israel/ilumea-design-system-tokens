import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@cristian-israel/ilumea_ui'
import { useMemo } from 'react'

import { formatShortcutKeys } from './parse-keys'
import { useShortcutStore } from './store'

export function ShortcutsHelp({ can }: { can?: (permission: string) => boolean }) {
  const open = useShortcutStore((state) => state.helpOpen)
  const setOpen = useShortcutStore((state) => state.setHelpOpen)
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent size="md" draggable={false}>
        <DialogHeader>
          <DialogTitle>Atalhos de teclado</DialogTitle>
          <DialogDescription>Comandos ativos no escopo atual.</DialogDescription>
        </DialogHeader>
        <div className="grid max-h-[60vh] gap-4 overflow-y-auto pr-1">
          {groups.length === 0 ? (
            <p className="text-body text-muted-foreground">Nenhum atalho ativo.</p>
          ) : (
            groups.map(([group, items]) => (
              <div key={group} className="grid gap-2">
                <p className="text-caption font-medium tracking-wide text-muted-foreground uppercase">
                  {group}
                </p>
                <ul className="grid gap-1.5">
                  {items.map((shortcut) => (
                    <li
                      key={shortcut.id}
                      className="flex items-center justify-between gap-3 rounded-md border border-border px-2.5 py-1.5"
                    >
                      <span className="min-w-0 truncate text-body">{shortcut.label}</span>
                      <kbd className="shrink-0 rounded border border-border bg-muted px-1.5 py-0.5 text-caption text-muted-foreground">
                        {formatShortcutKeys(shortcut.keys)}
                      </kbd>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
