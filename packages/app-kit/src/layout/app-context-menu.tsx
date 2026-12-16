import { iconClassName, toast } from '@cristian-israel/ilumea_ui'
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronsDownUp,
  Copy,
  ExternalLink,
  Link2,
  PanelLeft,
} from 'lucide-react'
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { copyTextToClipboard } from '../lib/clipboard'
import {
  openAppHrefInNewTab,
  resolveContextNavHref,
  toAbsoluteAppUrl,
} from '../lib/context-nav-href'
import {
  findClosestTabsRoot,
  findSingleVisibleTabsRoot,
  isEditableTarget,
  resolveTabsNavigation,
  type TabsNavigation,
} from '../lib/context-tabs'
import { useFinePointer } from '../lib/use-fine-pointer'

function useNavigationHistory(currentPath: string, onNavigate: (href: string) => void) {
  const [history, setHistory] = useState<{ entries: string[]; index: number }>(() => ({
    entries: [currentPath],
    index: 0,
  }))
  const navIntentRef = useRef<'back' | 'forward' | null>(null)
  const popstateRef = useRef(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const onPopState = () => {
      popstateRef.current = true
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    setHistory((prev) => {
      if (navIntentRef.current === 'back' || navIntentRef.current === 'forward') {
        navIntentRef.current = null
        popstateRef.current = false
        return prev
      }
      if (popstateRef.current) {
        popstateRef.current = false
        if (prev.index > 0 && prev.entries[prev.index - 1] === currentPath) {
          return { entries: prev.entries, index: prev.index - 1 }
        }
        if (prev.index < prev.entries.length - 1 && prev.entries[prev.index + 1] === currentPath) {
          return { entries: prev.entries, index: prev.index + 1 }
        }
      }
      if (prev.entries[prev.index] === currentPath) return prev
      const entries = [...prev.entries.slice(0, prev.index + 1), currentPath]
      return { entries, index: entries.length - 1 }
    })
  }, [currentPath])

  const canGoBack = history.index > 0
  const canGoForward = history.index < history.entries.length - 1

  const goBack = () => {
    if (!canGoBack) return
    const target = history.entries[history.index - 1]
    navIntentRef.current = 'back'
    setHistory((prev) => ({ entries: prev.entries, index: Math.max(0, prev.index - 1) }))
    if (
      typeof window !== 'undefined' &&
      typeof window.history.state?.idx === 'number' &&
      window.history.state.idx > 0
    ) {
      window.history.back()
    } else if (target) {
      onNavigate(target)
    }
  }

  const goForward = () => {
    if (!canGoForward) return
    const target = history.entries[history.index + 1]
    navIntentRef.current = 'forward'
    setHistory((prev) => ({
      entries: prev.entries,
      index: Math.min(prev.entries.length - 1, prev.index + 1),
    }))
    if (typeof window !== 'undefined' && typeof window.history.state?.idx === 'number') {
      window.history.forward()
    } else if (target) {
      onNavigate(target)
    }
  }

  return { canGoBack, canGoForward, goBack, goForward }
}

const menuIconClassName = iconClassName.sm

/** Marca o painel da sidebar (desktop + sheet mobile) para o menu de contexto. */
export const ILUMEA_SIDEBAR_ATTR = 'data-ilumea-sidebar'

function isContextFromSidebar(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  return Boolean(target.closest(`[${ILUMEA_SIDEBAR_ATTR}]`))
}

type MenuState = {
  x: number
  y: number
  selectedText: string
  targetHref: string | null
  tabsNav: TabsNavigation | null
  fromSidebar: boolean
}

function MenuButton({
  disabled,
  onSelect,
  children,
}: {
  disabled?: boolean
  onSelect: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onSelect}
      className="flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-left text-body outline-none select-none hover:bg-muted focus:bg-muted disabled:pointer-events-none disabled:opacity-50"
    >
      {children}
    </button>
  )
}

function MenuSeparator() {
  return <div role="separator" className="my-1 h-px bg-border" />
}

/**
 * Menu de contexto global do app: ouve `contextmenu` no `document` e renderiza em portal
 * com `pointer-events-auto z-[100]`, funcionando também por cima de Modal, Sheet, Drawer
 * e AlertDialog (que vivem em portals fora do AppShell). Menus específicos que chamam
 * `event.preventDefault()` (como o da DataTable) continuam tendo prioridade.
 */
export function AppContextMenu({
  currentPath,
  onNavigate,
  sidebarOpen,
  onToggleSidebar,
  onCollapseRoutes,
  children,
}: {
  currentPath: string
  onNavigate: (href: string) => void
  sidebarOpen?: boolean
  onToggleSidebar?: () => void
  /** Fecha os ramos de rota na sidebar. Grupos ficam como o usuário deixou. */
  onCollapseRoutes?: () => void
  children: ReactNode
}) {
  const finePointer = useFinePointer()
  const { canGoBack, canGoForward, goBack, goForward } = useNavigationHistory(
    currentPath,
    onNavigate,
  )
  const [menu, setMenu] = useState<MenuState | null>(null)
  const [position, setPosition] = useState<{ left: number; top: number }>({ left: 0, top: 0 })
  const menuRef = useRef<HTMLDivElement | null>(null)
  const hoveredTabsRef = useRef<HTMLElement | null>(null)
  const lastTabsRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (typeof document === 'undefined') return

    const onPointerMove = (event: PointerEvent) => {
      hoveredTabsRef.current = findClosestTabsRoot(event.target)
    }
    const onPointerDown = (event: PointerEvent) => {
      const root = findClosestTabsRoot(event.target)
      if (root) lastTabsRef.current = root
    }
    const onFocusIn = (event: FocusEvent) => {
      const root = findClosestTabsRoot(event.target)
      if (root) lastTabsRef.current = root
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      if (isEditableTarget(event.target)) return

      const candidates = [
        findClosestTabsRoot(document.activeElement),
        hoveredTabsRef.current,
        lastTabsRef.current,
        findSingleVisibleTabsRoot(),
      ]
      const tabsRoot = candidates.find((el): el is HTMLElement => Boolean(el && el.isConnected))
      if (!tabsRoot) return

      const nav = resolveTabsNavigation(tabsRoot)
      if (!nav) return

      const target = event.key === 'ArrowLeft' ? nav.prev : nav.next
      if (!target) return

      event.preventDefault()
      lastTabsRef.current = tabsRoot
      target.activate()
    }

    document.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('focusin', onFocusIn, true)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('focusin', onFocusIn, true)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  useEffect(() => {
    if (!finePointer || typeof document === 'undefined') return

    const onContextMenu = (event: MouseEvent) => {
      if (event.defaultPrevented) return
      event.preventDefault()
      const text =
        typeof window !== 'undefined' ? window.getSelection()?.toString().trim() ?? '' : ''
      const tabsRoot = findClosestTabsRoot(event.target)
      if (tabsRoot) lastTabsRef.current = tabsRoot
      setMenu({
        x: event.clientX,
        y: event.clientY,
        selectedText: text,
        targetHref: resolveContextNavHref(event.target),
        tabsNav: resolveTabsNavigation(tabsRoot),
        fromSidebar: isContextFromSidebar(event.target),
      })
    }

    document.addEventListener('contextmenu', onContextMenu)
    return () => document.removeEventListener('contextmenu', onContextMenu)
  }, [finePointer])

  useLayoutEffect(() => {
    if (!menu || typeof window === 'undefined') return
    const el = menuRef.current
    const width = el?.offsetWidth ?? 208
    const height = el?.offsetHeight ?? 200
    const pad = 8
    const left = Math.max(pad, Math.min(menu.x, window.innerWidth - width - pad))
    const top = Math.max(pad, Math.min(menu.y, window.innerHeight - height - pad))
    setPosition({ left, top })
  }, [menu])

  useEffect(() => {
    if (!menu || typeof window === 'undefined') return

    const close = () => setMenu(null)
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current?.contains(event.target as Node)) return
      close()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }

    window.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    window.addEventListener('blur', close)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      window.removeEventListener('blur', close)
    }
  }, [menu])

  const runAndClose = (fn: () => void) => {
    setMenu(null)
    fn()
  }

  return (
    <>
      {children}
      {finePointer && menu && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={menuRef}
              role="menu"
              style={{ left: position.left, top: position.top }}
              onContextMenu={(event) => event.preventDefault()}
              className="fixed z-[100] pointer-events-auto w-60 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
            >
              {menu.tabsNav && (menu.tabsNav.prev || menu.tabsNav.next) ? (
                <>
                  {menu.tabsNav.prev ? (
                    <MenuButton onSelect={() => runAndClose(menu.tabsNav!.prev!.activate)}>
                      <ChevronLeft className={menuIconClassName} aria-hidden />
                      <span className="min-w-0 flex-1 truncate">{menu.tabsNav.prev.label}</span>
                      <span className="ml-auto shrink-0 text-caption tabular-nums text-muted-foreground">
                        Ctrl+←
                      </span>
                    </MenuButton>
                  ) : null}
                  {menu.tabsNav.next ? (
                    <MenuButton onSelect={() => runAndClose(menu.tabsNav!.next!.activate)}>
                      <ChevronRight className={menuIconClassName} aria-hidden />
                      <span className="min-w-0 flex-1 truncate">{menu.tabsNav.next.label}</span>
                      <span className="ml-auto shrink-0 text-caption tabular-nums text-muted-foreground">
                        Ctrl+→
                      </span>
                    </MenuButton>
                  ) : null}
                  <MenuSeparator />
                </>
              ) : null}
              <MenuButton disabled={!canGoBack} onSelect={() => runAndClose(goBack)}>
                <ArrowLeft className={menuIconClassName} aria-hidden />
                Voltar
              </MenuButton>
              <MenuButton disabled={!canGoForward} onSelect={() => runAndClose(goForward)}>
                <ArrowRight className={menuIconClassName} aria-hidden />
                Avançar
              </MenuButton>
              <MenuSeparator />
              {menu.targetHref ? (
                <MenuButton
                  onSelect={() => runAndClose(() => openAppHrefInNewTab(menu.targetHref!))}
                >
                  <ExternalLink className={menuIconClassName} aria-hidden />
                  Abrir em nova guia
                </MenuButton>
              ) : null}
              {menu.selectedText ? (
                <MenuButton
                  onSelect={() =>
                    runAndClose(() => {
                      void copyTextToClipboard(menu.selectedText).then((ok) => {
                        if (ok) toast.success('Texto copiado')
                      })
                    })
                  }
                >
                  <Copy className={menuIconClassName} aria-hidden />
                  Copiar seleção
                </MenuButton>
              ) : null}
              <MenuButton
                onSelect={() =>
                  runAndClose(() => {
                    if (typeof window === 'undefined') return
                    const value = menu.targetHref
                      ? toAbsoluteAppUrl(menu.targetHref)
                      : window.location.href
                    void copyTextToClipboard(value).then((ok) => {
                      if (ok) toast.success('Link copiado')
                    })
                  })
                }
              >
                <Link2 className={menuIconClassName} aria-hidden />
                {menu.targetHref ? 'Copiar link' : 'Copiar link da página'}
              </MenuButton>
              {(menu.fromSidebar && onCollapseRoutes) || onToggleSidebar ? (
                <>
                  <MenuSeparator />
                  {menu.fromSidebar && onCollapseRoutes ? (
                    <MenuButton onSelect={() => runAndClose(onCollapseRoutes)}>
                      <ChevronsDownUp className={menuIconClassName} aria-hidden />
                      Recolher rotas
                    </MenuButton>
                  ) : null}
                  {onToggleSidebar ? (
                    <MenuButton onSelect={() => runAndClose(onToggleSidebar)}>
                      <PanelLeft className={menuIconClassName} aria-hidden />
                      {sidebarOpen ? 'Recolher menu' : 'Expandir menu'}
                    </MenuButton>
                  ) : null}
                </>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
