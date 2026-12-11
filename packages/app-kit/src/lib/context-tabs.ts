export type TabNavTarget = {
  label: string
  activate: () => void
}

export type TabsNavigation = {
  prev: TabNavTarget | null
  next: TabNavTarget | null
}

function asElement(target: EventTarget | null): Element | null {
  if (!target) return null
  if (target instanceof Element) return target
  if (target instanceof Node) return target.parentElement
  return null
}

export function isEditableTarget(target: EventTarget | null): boolean {
  const el = asElement(target)
  if (!el) return false
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
    return true
  }
  if (el instanceof HTMLElement && el.isContentEditable) return true
  return Boolean(el.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]'))
}

export function findClosestTabsRoot(target: EventTarget | null): HTMLElement | null {
  const el = asElement(target)
  if (!el) return null
  const bySlot = el.closest<HTMLElement>('[data-slot="tabs"]')
  if (bySlot) return bySlot
  const byList = el.closest<HTMLElement>('[role="tablist"]')
  if (byList?.parentElement) return byList.parentElement
  const byPanel = el.closest<HTMLElement>('[role="tabpanel"]')
  if (byPanel?.parentElement) return byPanel.parentElement
  return null
}

function isVisibleElement(el: HTMLElement): boolean {
  if (!el.isConnected) return false
  const rect = el.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0
}

export function findSingleVisibleTabsRoot(): HTMLElement | null {
  if (typeof document === 'undefined') return null
  const roots = Array.from(document.querySelectorAll<HTMLElement>('[data-slot="tabs"]')).filter(
    isVisibleElement,
  )
  return roots.length === 1 ? roots[0] : null
}

function activateTabTrigger(button: HTMLButtonElement): void {
  if (!button.isConnected || button.disabled) return
  button.focus()
  button.dispatchEvent(
    new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
      button: 0,
    }),
  )
  button.click()
}

function getDirectEnabledTabs(tabsRoot: HTMLElement): HTMLButtonElement[] {
  const candidates = Array.from(tabsRoot.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
  return candidates.filter((tab) => {
    if (tab.disabled || tab.getAttribute('aria-disabled') === 'true') return false
    const owner = tab.closest<HTMLElement>('[data-slot="tabs"]')
    if (owner && owner !== tabsRoot) return false
    return true
  })
}

export function resolveTabsNavigation(tabsRoot: HTMLElement | null): TabsNavigation | null {
  if (!tabsRoot || !tabsRoot.isConnected) return null
  const tabs = getDirectEnabledTabs(tabsRoot)
  if (tabs.length < 2) return null

  const activeIndex = tabs.findIndex(
    (tab) =>
      tab.getAttribute('data-state') === 'active' ||
      tab.getAttribute('aria-selected') === 'true',
  )
  if (activeIndex < 0) return null

  const prevEl = activeIndex > 0 ? tabs[activeIndex - 1] : null
  const nextEl = activeIndex < tabs.length - 1 ? tabs[activeIndex + 1] : null

  const toTarget = (el: HTMLButtonElement | null): TabNavTarget | null => {
    if (!el) return null
    const label = el.textContent?.replace(/\s+/g, ' ').trim() || 'Aba'
    return {
      label,
      activate: () => activateTabTrigger(el),
    }
  }

  return {
    prev: toTarget(prevEl),
    next: toTarget(nextEl),
  }
}
