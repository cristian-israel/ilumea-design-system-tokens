export type Shortcut = {
  id: string
  /** Ex.: `mod+k`, `mod+b`, `shift+/`, ou sequência `g c`. `mod` = Cmd (Mac) / Ctrl. */
  keys: string
  label: string
  /** Escopo ativo. Padrão `global`. */
  scope?: string
  permission?: string
  /** Grupo na paleta / ajuda. */
  group?: string
  /** Dispara mesmo com foco em input/textarea. */
  allowInInput?: boolean
  run: () => void
}
