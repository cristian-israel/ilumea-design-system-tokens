import { Toaster as Sonner, type ToasterProps } from 'sonner'

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="system"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            'border border-border bg-popover text-popover-foreground shadow-md gap-3',
          title: 'text-label font-medium',
          description: 'text-caption text-muted-foreground',
          icon: 'size-4',
          success:
            '!bg-success-subtle !border-success/25 [&_[data-title]]:!text-success-subtle-foreground [&_[data-icon]]:!text-success',
          error:
            '!bg-destructive-subtle !border-destructive/25 [&_[data-title]]:!text-destructive-subtle-foreground [&_[data-icon]]:!text-destructive',
          warning:
            '!bg-warning-subtle !border-warning/25 [&_[data-title]]:!text-warning-subtle-foreground [&_[data-icon]]:!text-warning',
          info:
            '!bg-info-subtle !border-info/25 [&_[data-title]]:!text-info-subtle-foreground [&_[data-icon]]:!text-info',
        },
      }}
      {...props}
    />
  )
}

export { toast } from 'sonner'
