import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  useUIStore,
} from '@cristian-israel/ilumea_ui'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

export type ActionState =
  | { status: 'idle' }
  | { status: 'pending'; pending: string }
  | { status: 'success'; success: string }
  | { status: 'error'; message: string }

type ActionDialogValue = {
  state: ActionState
  busy: boolean
  /**
   * `success` omitido/vazio: fecha o dialog ao concluir (só feedback de pending + erro).
   * Útil para carga/abertura em que o resultado já é a próxima tela/viewer.
   */
  run: (
    labels: { pending: string; success?: string },
    task: () => Promise<void>,
  ) => Promise<void>
  fail: (message: string) => void
}

const ActionDialogContext = createContext<ActionDialogValue | null>(null)
const idle: ActionState = { status: 'idle' }

function messageFromError(error: unknown) {
  if (error instanceof Error && error.message) return error.message
  return 'Não foi possível concluir'
}

/** Evita ring/focus no botão de origem (ex.: DropdownMenuTrigger) enquanto o dialog está aberto. */
function blurActiveElement() {
  if (typeof document === 'undefined') return
  const active = document.activeElement
  if (active instanceof HTMLElement) active.blur()
}

/**
 * O DropdownMenu do Radix devolve o foco ao trigger *depois* do onSelect.
 * Um blur imediato não basta — agenda de novo após o restore.
 */
function blurActiveElementSoon() {
  blurActiveElement()
  if (typeof queueMicrotask === 'function') queueMicrotask(blurActiveElement)
  if (typeof window === 'undefined') return
  window.setTimeout(blurActiveElement, 0)
  window.setTimeout(blurActiveElement, 50)
}

export function ActionDialogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ActionState>(idle)
  const busyRef = useRef(false)

  const close = useCallback(() => {
    busyRef.current = false
    useUIStore.getState().setActionBusy(false)
    setState(idle)
  }, [])

  const fail = useCallback((message: string) => {
    if (busyRef.current) return
    busyRef.current = true
    blurActiveElementSoon()
    useUIStore.getState().setActionBusy(true)
    setState({ status: 'error', message })
  }, [])

  const run = useCallback(
    async (labels: { pending: string; success?: string }, task: () => Promise<void>) => {
      if (busyRef.current) return
      busyRef.current = true
      blurActiveElementSoon()
      useUIStore.getState().setActionBusy(true)
      setState({ status: 'pending', pending: labels.pending })
      try {
        await task()
        const success = labels.success?.trim()
        if (success) {
          setState({ status: 'success', success })
        } else {
          close()
        }
      } catch (error) {
        setState({ status: 'error', message: messageFromError(error) })
      }
    },
    [close],
  )

  const value: ActionDialogValue = {
    state,
    busy: state.status !== 'idle',
    run,
    fail,
  }

  return (
    <ActionDialogContext.Provider value={value}>
      {children}
      <ActionDialog state={state} onClose={close} />
    </ActionDialogContext.Provider>
  )
}

export function useActionDialog() {
  const value = useContext(ActionDialogContext)
  if (!value) {
    throw new Error('useActionDialog precisa do ActionDialogProvider.')
  }
  return value
}

function ActionDialog({ state, onClose }: { state: ActionState; onClose: () => void }) {
  const shownRef = useRef(state)
  if (state.status !== 'idle') {
    shownRef.current = state
  }
  const shown = state.status === 'idle' ? shownRef.current : state

  useEffect(() => {
    if (state.status !== 'success' && state.status !== 'error') return
    const delay = state.status === 'success' ? 1000 : 4000
    const timer = window.setTimeout(onClose, delay)
    return () => window.clearTimeout(timer)
  }, [state, onClose])

  const title =
    shown.status === 'pending'
      ? shown.pending
      : shown.status === 'success'
        ? shown.success
        : shown.status === 'error'
          ? 'Não foi possível concluir'
          : ''

  return (
    <Dialog
      open={state.status !== 'idle'}
      onOpenChange={(open) => {
        if (!open && state.status === 'error') onClose()
      }}
    >
      <DialogContent
        size="sm"
        showCloseButton={false}
        draggable={false}
        className="z-[80] max-w-xs items-center gap-3 px-6 py-8 text-center"
        onInteractOutside={(event) => {
          if (state.status !== 'error') event.preventDefault()
        }}
        onEscapeKeyDown={(event) => {
          if (state.status !== 'error') event.preventDefault()
        }}
      >
        <div className="flex size-12 items-center justify-center" aria-hidden>
          {shown.status === 'pending' ? <Loader /> : null}
          {shown.status === 'success' ? <SuccessMark /> : null}
          {shown.status === 'error' ? <ErrorMark /> : null}
        </div>
        <DialogTitle className="text-balance text-label font-semibold text-foreground">
          {title}
        </DialogTitle>
        {shown.status === 'error' ? (
          <DialogDescription className="max-w-[16rem] text-pretty text-caption text-muted-foreground">
            {shown.message}
          </DialogDescription>
        ) : (
          <DialogDescription className="sr-only">{title}</DialogDescription>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Loader() {
  return (
    <svg className="size-10 animate-spin text-primary" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path
        className="opacity-90"
        d="M12 2a10 10 0 0 1 10 10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

function SuccessMark() {
  return (
    <svg viewBox="0 0 48 48" className="size-12 text-success" aria-hidden>
      <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path
        d="M14 25 l7 7 l13-15"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ErrorMark() {
  return (
    <svg viewBox="0 0 48 48" className="size-12 text-destructive" aria-hidden>
      <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path
        d="M17 17 l14 14 M31 17 l-14 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
