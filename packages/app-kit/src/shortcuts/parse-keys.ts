/** Normaliza string de atalho: `Mod+K` → `mod+k`. */
export function normalizeShortcutKeys(keys: string) {
  return keys
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((chord) =>
      chord
        .split('+')
        .map((part) => part.trim())
        .filter(Boolean)
        .join('+'),
    )
    .filter(Boolean)
}

export function eventToChord(event: KeyboardEvent): string | null {
  const key = event.key
  if (key === 'Control' || key === 'Meta' || key === 'Alt' || key === 'Shift') return null

  const parts: string[] = []
  if (event.metaKey || event.ctrlKey) parts.push('mod')
  if (event.altKey) parts.push('alt')
  if (event.shiftKey) parts.push('shift')

  let token = key.length === 1 ? key.toLowerCase() : key.toLowerCase()
  if (token === ' ') token = 'space'
  if (token === 'escape') token = 'escape'
  if (token === 'arrowup') token = 'arrowup'
  if (token === 'arrowdown') token = 'arrowdown'
  if (token === 'arrowleft') token = 'arrowleft'
  if (token === 'arrowright') token = 'arrowright'

  parts.push(token)
  return parts.join('+')
}

export function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  const tag = target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  return Boolean(target.closest('[contenteditable="true"]'))
}

/** Rótulo amigável: `mod+k` → `⌘K` / `Ctrl+K`. */
export function formatShortcutKeys(keys: string, isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)) {
  const mod = isMac ? '⌘' : 'Ctrl'
  return normalizeShortcutKeys(keys)
    .map((chord) =>
      chord
        .split('+')
        .map((part) => {
          if (part === 'mod') return mod
          if (part === 'alt') return isMac ? '⌥' : 'Alt'
          if (part === 'shift') return isMac ? '⇧' : 'Shift'
          if (part === 'escape') return 'Esc'
          if (part === 'space') return 'Space'
          if (/^f([1-9]|1[0-2])$/.test(part)) return part.toUpperCase()
          if (part.length === 1) return part.toUpperCase()
          return part
        })
        .join(isMac ? '' : '+'),
    )
    .join(' ')
}
