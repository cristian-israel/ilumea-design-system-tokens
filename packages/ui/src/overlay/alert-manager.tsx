import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/alert-dialog'
import { buttonVariants } from '../components/button'
import { cn } from '../lib/cn'
import { runOverlayRedirect, useUIStore } from './store'

export function AlertManager() {
  const alert = useUIStore((state) => state.alert)
  const closeAlert = useUIStore((state) => state.closeAlert)

  if (!alert) return null

  const finish = () => {
    alert.onClose?.()
    closeAlert()
    runOverlayRedirect(alert.redirectOnClose)
  }

  const actions =
    alert.actions ??
    (alert.hiddenButtonClose ? [] : [{ label: 'Fechar', onClick: () => undefined }])

  return (
    <AlertDialog open onOpenChange={() => undefined}>
      <AlertDialogContent size="md" onEscapeKeyDown={(event) => event.preventDefault()}>
        <AlertDialogHeader>
          <AlertDialogTitle>{alert.title}</AlertDialogTitle>
          {alert.description ? (
            <AlertDialogDescription>{alert.description}</AlertDialogDescription>
          ) : null}
        </AlertDialogHeader>
        {alert.content}
        {actions.length > 0 ? (
          <AlertDialogFooter>
            {actions.map((action) => {
              const click = () => {
                action.onClick()
                if (!action.keepAlertOpen) finish()
              }
              if (action.variant === 'outline') {
                return (
                  <AlertDialogCancel key={action.label} onClick={click}>
                    {action.label}
                  </AlertDialogCancel>
                )
              }
              return (
                <AlertDialogAction
                  key={action.label}
                  className={cn(action.variant === 'destructive' && buttonVariants({ variant: 'destructive' }))}
                  onClick={click}
                >
                  {action.label}
                </AlertDialogAction>
              )
            })}
          </AlertDialogFooter>
        ) : null}
      </AlertDialogContent>
    </AlertDialog>
  )
}
