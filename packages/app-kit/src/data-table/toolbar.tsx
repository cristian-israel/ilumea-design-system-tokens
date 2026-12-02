import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  iconClassName,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@ilumea/ui'
import { Link2 } from 'lucide-react'
import { Link } from 'react-router'

import type { ToolbarAction, ToolbarDependency } from './types'

/** Glifo único do chrome da DataTable (toolbar + header). */
export const dataTableIconClassName = iconClassName.sm

function ToolbarActionButton({ action }: { action: ToolbarAction }) {
  const Icon = action.icon
  const iconOnly = Boolean(Icon)
  const content = (
    <>
      {Icon ? <Icon className={dataTableIconClassName} aria-hidden /> : null}
      {iconOnly ? <span className="sr-only">{action.label}</span> : action.label}
    </>
  )

  if (action.href && !action.onClick) {
    const link = (
      <Button
        asChild
        variant={action.variant ?? 'outline'}
        size={iconOnly ? 'icon-sm' : 'sm'}
        disabled={action.disabled}
      >
        <Link to={action.href}>{content}</Link>
      </Button>
    )
    if (!iconOnly) return link
    return (
      <Tooltip>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent>{action.label}</TooltipContent>
      </Tooltip>
    )
  }

  const button = (
    <Button
      type="button"
      variant={action.variant ?? 'outline'}
      size={iconOnly ? 'icon-sm' : 'sm'}
      disabled={action.disabled}
      aria-label={iconOnly ? action.label : undefined}
      onClick={action.onClick}
    >
      {content}
    </Button>
  )

  if (!iconOnly) return button
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent>{action.label}</TooltipContent>
    </Tooltip>
  )
}

export function DataTableToolbarActions({
  actions,
  dependencies,
}: {
  actions?: ToolbarAction[]
  dependencies?: ToolbarDependency[]
}) {
  const enabledDependencies = (dependencies ?? []).filter((item) => !item.disabled)

  return (
    <div className="ml-auto flex flex-wrap items-center gap-2">
      {dependencies && dependencies.length > 0 ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              <Link2 className={dataTableIconClassName} aria-hidden />
              Dependências
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {dependencies.map((item) => (
              <DropdownMenuItem key={item.id} disabled={item.disabled} onSelect={() => item.onClick()}>
                {item.label}
              </DropdownMenuItem>
            ))}
            {enabledDependencies.length > 1 ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => {
                    for (const item of enabledDependencies) item.onClick()
                  }}
                >
                  Recarregar todas
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}

      {(actions ?? []).map((action) => (
        <ToolbarActionButton key={action.id} action={action} />
      ))}
    </div>
  )
}
