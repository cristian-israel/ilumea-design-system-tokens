import { Avatar as AvatarPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

export type AvatarProps = ComponentProps<typeof AvatarPrimitive.Root> & {
  size?: 'sm' | 'md' | 'lg'
}

const sizeClass = {
  sm: 'size-6 text-[10px]',
  md: 'size-8 text-caption',
  lg: 'size-10 text-label',
} as const

export function Avatar({ className, size = 'md', ...props }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      className={cn(
        'relative flex shrink-0 overflow-hidden rounded-full bg-muted text-muted-foreground',
        sizeClass[size],
        className,
      )}
      {...props}
    />
  )
}

export type AvatarImageProps = ComponentProps<typeof AvatarPrimitive.Image>

export function AvatarImage({ className, ...props }: AvatarImageProps) {
  return (
    <AvatarPrimitive.Image className={cn('aspect-square size-full object-cover', className)} {...props} />
  )
}

export type AvatarFallbackProps = ComponentProps<typeof AvatarPrimitive.Fallback>

export function AvatarFallback({ className, ...props }: AvatarFallbackProps) {
  return (
    <AvatarPrimitive.Fallback
      className={cn(
        'flex size-full items-center justify-center bg-muted font-medium text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}
