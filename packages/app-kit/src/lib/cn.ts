import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/** Tipografia semântica Ilumea — não conflitar com text-<cor>. */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['caption', 'label', 'body', 'title', 'display'] }],
    },
  },
})

export function cn(...parts: ClassValue[]) {
  return twMerge(clsx(parts))
}
