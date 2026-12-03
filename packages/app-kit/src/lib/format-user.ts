const SMALL_WORDS = new Set(['da', 'de', 'do', 'dos', 'das', 'e'])

function cleanWords(raw: string): string[] {
  if (!raw || !raw.trim()) return []
  return raw
    .trim()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

function capitalizeWord(word: string): string {
  const lower = word.toLocaleLowerCase('pt-BR')
  return lower.charAt(0).toLocaleUpperCase('pt-BR') + lower.slice(1)
}

/**
 * Extrai iniciais para avatar:
 * - Ignora caracteres especiais e conectores (`da`, `de`, `do`, `dos`, `das`, `e`).
 * - 2+ palavras válidas: primeira letra da 1ª e da 2ª palavra.
 * - Apenas 1 palavra: apenas a primeira letra dela.
 */
export function getUserInitials(name: string): string {
  const words = cleanWords(name)
  if (words.length === 0) return ''

  const first = words[0]
  const second = words.find(
    (word, index) => index > 0 && !SMALL_WORDS.has(word.toLocaleLowerCase('pt-BR')),
  )

  if (!second) {
    return first.charAt(0).toLocaleUpperCase('pt-BR')
  }

  return `${first.charAt(0)}${second.charAt(0)}`.toLocaleUpperCase('pt-BR')
}

/**
 * Formata nome completo para `Nome Sobrenome`, capitalizado e ignorando conectores ao escolher o sobrenome.
 */
export function formatNameAndSurname(name: string): string {
  const words = cleanWords(name)
  if (words.length === 0) return ''

  const first = words[0]
  const second = words.find(
    (word, index) => index > 0 && !SMALL_WORDS.has(word.toLocaleLowerCase('pt-BR')),
  )

  if (!second) {
    return capitalizeWord(first)
  }

  return `${capitalizeWord(first)} ${capitalizeWord(second)}`
}

