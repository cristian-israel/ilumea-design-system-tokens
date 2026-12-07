import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  iconClassName,
  toast,
} from '@cristian-israel/ilumea_ui'
import { ArrowLeft, ArrowRight, ChevronsDownUp, Copy, ExternalLink, Link2, PanelLeft } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'

import { copyTextToClipboard } from '../lib/clipboard'
import {
  openAppHrefInNewTab,
  resolveContextNavHref,
  toAbsoluteAppUrl,
} from '../lib/context-nav-href'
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
  const [selectedText, setSelectedText] = useState('')
  const [targetHref, setTargetHref] = useState<string | null>(null)

  // Menu de botão direito é desktop; no touch o long-press não deve abrir esse atalho.
  if (!finePointer) return children

  return (
    <ContextMenu
      onOpenChange={(open) => {
        if (!open) setTargetHref(null)
      }}
    >
      <ContextMenuTrigger
        asChild
        onContextMenu={(event) => {
          const text = typeof window !== 'undefined' ? window.getSelection()?.toString().trim() ?? '' : ''
          setSelectedText(text)
          setTargetHref(resolveContextNavHref(event.target))
        }}
      >
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuItem disabled={!canGoBack} onSelect={goBack}>
          <ArrowLeft className={menuIconClassName} aria-hidden />
          Voltar
        </ContextMenuItem>
        <ContextMenuItem disabled={!canGoForward} onSelect={goForward}>
          <ArrowRight className={menuIconClassName} aria-hidden />
          Avançar
        </ContextMenuItem>
        <ContextMenuSeparator />
        {targetHref ? (
          <ContextMenuItem onSelect={() => openAppHrefInNewTab(targetHref)}>
            <ExternalLink className={menuIconClassName} aria-hidden />
            Abrir em nova guia
          </ContextMenuItem>
        ) : null}
        {selectedText ? (
          <ContextMenuItem
            onSelect={() => {
              void copyTextToClipboard(selectedText).then((ok) => {
                if (ok) toast.success('Texto copiado')
              })
            }}
          >
            <Copy className={menuIconClassName} aria-hidden />
            Copiar seleção
          </ContextMenuItem>
        ) : null}
        <ContextMenuItem
          onSelect={() => {
            if (typeof window === 'undefined') return
            const value = targetHref ? toAbsoluteAppUrl(targetHref) : window.location.href
            void copyTextToClipboard(value).then((ok) => {
              if (ok) toast.success('Link copiado')
            })
          }}
        >
          <Link2 className={menuIconClassName} aria-hidden />
          {targetHref ? 'Copiar link' : 'Copiar link da página'}
        </ContextMenuItem>
        {onCollapseRoutes || onToggleSidebar ? (
          <>
            <ContextMenuSeparator />
            {onCollapseRoutes ? (
              <ContextMenuItem onSelect={onCollapseRoutes}>
                <ChevronsDownUp className={menuIconClassName} aria-hidden />
                Recolher rotas
              </ContextMenuItem>
            ) : null}
            {onToggleSidebar ? (
              <ContextMenuItem onSelect={onToggleSidebar}>
                <PanelLeft className={menuIconClassName} aria-hidden />
                {sidebarOpen ? 'Recolher menu' : 'Expandir menu'}
              </ContextMenuItem>
            ) : null}
          </>
        ) : null}
      </ContextMenuContent>
    </ContextMenu>
  )
}
