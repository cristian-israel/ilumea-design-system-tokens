import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import { forwardRef, type ButtonHTMLAttributes } from 'react'

import { cn } from '../lib/cn'

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-transparent text-label font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-hover',
        secondary: 'border-border bg-secondary text-secondary-foreground hover:bg-muted active:bg-muted',
        ghost: 'hover:bg-muted hover:text-foreground active:bg-muted',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/90',
        outline: 'border-border bg-control-surface hover:bg-muted active:bg-muted',
      },
      size: {
        // !size-* vence width/height=24 do Lucide (comum com asChild + Link)
        sm: 'h-control-sm gap-1.5 px-2.5 text-caption [&_svg]:size-icon-sm!',
        md: 'h-control-md px-4 [&_svg]:size-icon-md!',
        lg: 'h-control-lg px-5 [&_svg]:size-icon-md!',
        icon: 'size-control-md [&_svg]:size-icon-md!',
        'icon-sm': 'size-control-sm [&_svg]:size-icon-sm!',
        'icon-xs': 'size-control-xs [&_svg]:size-icon-xs!',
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

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size = 'md', asChild, ...props },
  ref,
) {
  const Comp = asChild ? Slot.Root : 'button'
  return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
})

export { buttonVariants }
