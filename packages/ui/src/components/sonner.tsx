import { Toaster as Sonner, type ToasterProps } from 'sonner'

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="system"
      className="toaster group"
      closeButton
      toastOptions={{
        classNames: {
          toast:
            'border border-sidebar-border bg-sidebar text-sidebar-foreground shadow-md gap-3',
          title: 'text-label font-medium text-sidebar-foreground',
          description: 'text-caption text-sidebar-foreground/75',
          icon: 'size-4',
          closeButton:
            'border border-sidebar-border bg-sidebar text-sidebar-foreground hover:bg-sidebar-accent',
          success:
            '!bg-sidebar !border-success/30 [&_[data-title]]:!text-sidebar-foreground [&_[data-icon]]:!text-success',
          error:
            '!bg-sidebar !border-destructive/30 [&_[data-title]]:!text-sidebar-foreground [&_[data-icon]]:!text-destructive',
          warning:
            '!bg-sidebar !border-warning/35 [&_[data-title]]:!text-sidebar-foreground [&_[data-icon]]:!text-warning',
          info:
            '!bg-sidebar !border-info/30 [&_[data-title]]:!text-sidebar-foreground [&_[data-icon]]:!text-info',
        },
      }}
      {...props}
    />
  )
}

export { toast } from 'sonner'
