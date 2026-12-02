/** Classes de glifo alinhadas aos tokens `--icon-*` (mesmo padrão da DataTable). */
export const iconClassName = {
  xs: 'size-icon-xs',
  sm: 'size-icon-sm',
  md: 'size-icon-md',
  lg: 'size-icon-lg',
} as const

export type IconSize = keyof typeof iconClassName
