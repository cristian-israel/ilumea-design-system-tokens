import { eventToChord, isEditableTarget, normalizeShortcutKeys } from './parse-keys'
import { useShortcutStore } from './store'
import type { Shortcut } from './types'

type HotkeyOptions = {
  can?: (permission: string) => boolean
}

/**
 * Liga o listener global. Retorna cleanup.
 * Suporta acordes (`mod+k`) e sequências (`g c`) com janela de 800ms.
 */
export function bindShortcutHotkeys(options: HotkeyOptions = {}) {
  let sequence: string[] = []
  let sequenceTimer: number | undefined

  const clearSequence = () => {
    sequence = []
    if (sequenceTimer !== undefined) {
      window.clearTimeout(sequenceTimer)
      sequenceTimer = undefined
    }
  }

  const matches = (shortcut: Shortcut, chords: string[]) => {
    const expected = normalizeShortcutKeys(shortcut.keys)
    if (expected.length !== chords.length) return false
    return expected.every((chord, index) => chord === chords[index])
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.repeat) return
    const chord = eventToChord(event)
    if (!chord) return

    const { paletteOpen, helpOpen } = useShortcutStore.getState()
    if (paletteOpen || helpOpen) {
      // Só deixa Esc fechar; a paleta trata o resto.
      return
    }

    const editable = isEditableTarget(event.target)
    const candidates = useShortcutStore.getState().listActive(options.can)

    const nextSequence = [...sequence, chord]
    const exact = candidates.find((shortcut) => matches(shortcut, nextSequence))
    if (exact) {
      if (editable && !exact.allowInInput) {
        clearSequence()
        return
      }
      event.preventDefault()
      clearSequence()
      exact.run()
      return
    }

    const prefix = candidates.some((shortcut) => {
      const expected = normalizeShortcutKeys(shortcut.keys)
      if (expected.length <= nextSequence.length) return false
      return expected.slice(0, nextSequence.length).every((part, index) => part === nextSequence[index])
    })

    if (prefix) {
      if (editable) {
        // Não inicia sequência em campo editável.
        clearSequence()
        return
      }
      event.preventDefault()
      sequence = nextSequence
      if (sequenceTimer !== undefined) window.clearTimeout(sequenceTimer)
      sequenceTimer = window.setTimeout(clearSequence, 800)
      return
    }

    clearSequence()
  }

  window.addEventListener('keydown', onKeyDown)
  return () => {
    clearSequence()
    window.removeEventListener('keydown', onKeyDown)
  }
}
