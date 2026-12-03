import { flushSync } from 'react-dom'

export const THEME_TRANSITION_DURATION_MS = 1000
export const THEME_TRANSITION_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)'

const STYLE_ID = 'ilumea-theme-transition-style'

export type ThemeTransitionEventLike = {
  clientX: number
  clientY: number
  detail?: number
  currentTarget?: EventTarget | null
}

export type ThemeTransitionOrigin =
  | { x: number; y: number }
  | HTMLElement
  | ThemeTransitionEventLike
  | null
  | undefined

let activeTransitionId = 0

function isHTMLElement(value: unknown): value is HTMLElement {
  return typeof HTMLElement !== 'undefined' && value instanceof HTMLElement
}

function centerOfElement(element: HTMLElement): { x: number; y: number } {
  const rect = element.getBoundingClientRect()
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  }
}

export function resolveTransitionOrigin(origin?: ThemeTransitionOrigin): { x: number; y: number } {
  if (typeof window === 'undefined') return { x: 0, y: 0 }

  if (origin) {
    if (isHTMLElement(origin)) {
      return centerOfElement(origin)
    }
    if ('x' in origin && 'y' in origin) {
      return { x: origin.x, y: origin.y }
    }
    if ('clientX' in origin && 'clientY' in origin) {
      const isPointerClick =
        (origin.detail ?? 1) > 0 && (origin.clientX !== 0 || origin.clientY !== 0)
      if (isPointerClick) {
        return { x: origin.clientX, y: origin.clientY }
      }
      if (isHTMLElement(origin.currentTarget)) {
        return centerOfElement(origin.currentTarget)
      }
    }
  }

  if (
    typeof document !== 'undefined' &&
    isHTMLElement(document.activeElement) &&
    document.activeElement !== document.body &&
    document.activeElement !== document.documentElement
  ) {
    const rect = document.activeElement.getBoundingClientRect()
    if (rect.width > 0 || rect.height > 0) {
      return centerOfElement(document.activeElement)
    }
  }

  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  }
}

function setTransitionStyle(x: number, y: number, endRadius: number): HTMLStyleElement {
  let style = document.getElementById(STYLE_ID) as HTMLStyleElement | null
  if (!style) {
    style = document.createElement('style')
    style.id = STYLE_ID
    document.head.appendChild(style)
  }
  style.textContent = `
*, *::before, *::after {
  transition: none !important;
}
@keyframes ilumea-theme-reveal {
  from {
    clip-path: circle(0px at ${x}px ${y}px);
  }
  to {
    clip-path: circle(${endRadius}px at ${x}px ${y}px);
  }
}
::view-transition-group(root) {
  animation: none;
}
::view-transition-old(root) {
  animation: none;
  mix-blend-mode: normal;
  z-index: 1;
}
::view-transition-new(root) {
  animation: ilumea-theme-reveal ${THEME_TRANSITION_DURATION_MS}ms ${THEME_TRANSITION_EASING} both;
  mix-blend-mode: normal;
  z-index: 9999;
}
`
  return style
}

function commitSync(update: () => void): void {
  try {
    flushSync(update)
  } catch {
    update()
  }
}

/**
 * Executa a troca de tema com View Transitions API (revelação circular a partir do botão clicado).
 * Sem suporte no navegador ou com `prefers-reduced-motion: reduce`, aplica a troca diretamente.
 */
export function runThemeTransition(
  update: () => void,
  origin?: ThemeTransitionOrigin,
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    update()
    return
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const startViewTransition = (
    document as Document & {
      startViewTransition?: (callback: () => void) => {
        ready: Promise<void>
        finished: Promise<void>
      }
    }
  ).startViewTransition

  if (prefersReducedMotion || typeof startViewTransition !== 'function') {
    update()
    return
  }

  const { x, y } = resolveTransitionOrigin(origin)
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  )

  const transitionId = ++activeTransitionId
  const style = setTransitionStyle(x, y, endRadius)

  const transition = startViewTransition.call(document, () => {
    commitSync(update)
  })

  transition.finished
    .catch(() => {
      /* ignora abort em trocas consecutivas */
    })
    .finally(() => {
      if (transitionId === activeTransitionId) {
        style.remove()
      }
    })
}
