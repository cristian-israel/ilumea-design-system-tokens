/** Marca botão/controle de navegação SPA para o menu de contexto (abrir em nova guia). */
export const ILUMEA_NAV_HREF_ATTR = 'data-ilumea-href'

function isSkippableHref(href: string) {
  const value = href.trim()
  if (!value || value.startsWith('#')) return true
  const lower = value.toLowerCase()
  return (
    lower.startsWith('javascript:') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('tel:')
  )
}

/** Resolve href de rota a partir do alvo do botão direito (`data-ilumea-href` ou `<a href>`). */
export function resolveContextNavHref(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null

  const marked = target.closest(`[${ILUMEA_NAV_HREF_ATTR}]`)
  if (marked) {
    const href = marked.getAttribute(ILUMEA_NAV_HREF_ATTR)?.trim()
    if (href && !isSkippableHref(href)) return href
  }

  const anchor = target.closest('a[href]')
  if (anchor instanceof HTMLAnchorElement) {
    const href = anchor.getAttribute('href')?.trim()
    if (href && !isSkippableHref(href)) return href
  }

  return null
}

export function toAbsoluteAppUrl(href: string): string {
  if (typeof window === 'undefined') return href
  try {
    return new URL(href, window.location.href).href
  } catch {
    return href
  }
}

export function openAppHrefInNewTab(href: string) {
  if (typeof window === 'undefined') return
  window.open(toAbsoluteAppUrl(href), '_blank', 'noopener,noreferrer')
}
