import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ButtonHTMLAttributes } from 'react'

import { cn } from '../lib/cn'

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-transparent text-label font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-muted',
        ghost: 'hover:bg-muted hover:text-foreground',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border-border bg-background hover:bg-muted',
      },
      size: {
        sm: 'h-control-sm gap-1.5 px-2.5 text-caption [&_svg:not([class*=\'size-\'])]:size-icon-sm',
        md: 'h-control-md px-4 [&_svg:not([class*=\'size-\'])]:size-icon-md',
        lg: 'h-control-lg px-5 [&_svg:not([class*=\'size-\'])]:size-icon-md',
        icon: 'size-control-md [&_svg:not([class*=\'size-\'])]:size-icon-md',
        'icon-sm': 'size-control-sm [&_svg:not([class*=\'size-\'])]:size-icon-sm',
        'icon-xs': 'size-control-xs [&_svg:not([class*=\'size-\'])]:size-icon-xs',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
)

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }

export function Button({ className, variant, size, asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button'
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export { buttonVariants }
