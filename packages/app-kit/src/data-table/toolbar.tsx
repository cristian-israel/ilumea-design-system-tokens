import {
  Badge,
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
  useUIStore,
} from '@cristian-israel/ilumea_ui'
import { Download, Info, Link2, Plus, RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import type {
  ExportFormat,
  TableDownloadCustomItem,
  TableInfo,
  ToolbarAction,
  ToolbarDependency,
  ToolbarNovo,
} from './types'

/** Glifo único do chrome da DataTable (toolbar + header). */
export const dataTableIconClassName = iconClassName.sm

function ToolbarActionBadge({ value }: { value: number | string }) {
  if (value === 0 || value === '0' || value === '') return null
  const label = typeof value === 'number' ? (value > 99 ? '99+' : String(value)) : value
  return (
    <Badge className="absolute -top-1 -right-1 h-4 min-w-4 justify-center px-1" variant="destructive">
      {label}
    </Badge>
  )
}

function ToolbarActionButton({ action }: { action: ToolbarAction }) {
  const Icon = action.icon
  const content = (
    <>
      {Icon ? <Icon className={dataTableIconClassName} aria-hidden /> : null}
      {action.label}
    </>
  )
  const badge =
    action.badge != null ? <ToolbarActionBadge value={action.badge} /> : null

  if (action.href && !action.onClick) {
    return (
      <div className="relative inline-flex">
        <Button asChild variant={action.variant ?? 'outline'} size="sm" disabled={action.disabled}>
          <Link to={action.href}>{content}</Link>
        </Button>
        {badge}
      </div>
    )
  }

  return (
    <div className="relative inline-flex">
      <Button
        type="button"
        variant={action.variant ?? 'outline'}
        size="sm"
        disabled={action.disabled}
        onClick={action.onClick}
      >
        {content}
      </Button>
      {badge}
    </div>
  )
}

function infoContent(content: ReactNode) {
  if (typeof content === 'string') {
    return <p className="text-body text-foreground">{content}</p>
  }
  return content
}

function openTableInfo(modalId: string, info: TableInfo) {
  useUIStore.getState().openModal({
    id: modalId,
    title: info.title ?? 'Informações',
    content: infoContent(info.content),
    size: 'md',
  })
}

const exportLabels: Record<ExportFormat, string> = {
  json: 'JSON',
  csv: 'CSV',
  excel: 'Excel',
}

function ToolbarSection({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>
}

function InfoButton({ info, modalId }: { info: TableInfo; modalId: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label="Informações"
          onClick={() => openTableInfo(modalId, info)}
        >
          <Info className={dataTableIconClassName} aria-hidden />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Informações</TooltipContent>
    </Tooltip>
  )
}

function NovoButton({ novo }: { novo: ToolbarNovo }) {
  const label = novo.label ?? 'Novo'
  const content = (
    <>
      <Plus className={dataTableIconClassName} aria-hidden />
      {label}
    </>
  )
  if (novo.href && !novo.onClick) {
    return (
      <Button asChild variant="default" size="sm" disabled={novo.disabled}>
        <Link to={novo.href}>{content}</Link>
      </Button>
    )
  }
  return (
    <Button type="button" variant="default" size="sm" disabled={novo.disabled} onClick={novo.onClick}>
      {content}
    </Button>
  )
}

export function DataTableToolbarActions({
  downloadFormats,
  onDownload,
  downloadCustomItems,
  extras,
  reload,
  reloadDisabled,
  reloadTooltip = 'Recarregar',
  dependencies,
  novo,
  info,
  infoModalId,
}: {
  downloadFormats?: ExportFormat[]
  onDownload?: (format: ExportFormat) => void
  downloadCustomItems?: TableDownloadCustomItem[]
  extras?: ToolbarAction[]
  reload?: () => void
  reloadDisabled?: boolean
  reloadTooltip?: string
  dependencies?: ToolbarDependency[]
  novo?: ToolbarNovo
  info?: TableInfo
  infoModalId: string
}) {
  const enabledDependencies = (dependencies ?? []).filter((item) => !item.disabled)
  const hasList = Boolean(reload || (dependencies && dependencies.length > 0) || novo)
  const hasBuiltInDownload = Boolean(downloadFormats && downloadFormats.length > 0 && onDownload)
  const hasCustomDownload = Boolean(downloadCustomItems && downloadCustomItems.length > 0)
  const hasDownload = hasBuiltInDownload || hasCustomDownload

  const sections: ReactNode[] = []

  if (hasDownload) {
    sections.push(
      <ToolbarSection key="baixar">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              <Download className={dataTableIconClassName} aria-hidden />
              Baixar
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {hasBuiltInDownload
              ? downloadFormats!.map((format) => (
                  <DropdownMenuItem key={format} onSelect={() => onDownload!(format)}>
                    {exportLabels[format]}
                  </DropdownMenuItem>
                ))
              : null}
            {hasBuiltInDownload && hasCustomDownload ? <DropdownMenuSeparator /> : null}
            {hasCustomDownload
              ? downloadCustomItems!.map((item) => (
                  <DropdownMenuItem
                    key={item.id}
                    disabled={item.disabled}
                    onSelect={() => {
                      if (item.disabled) return
                      item.onClick()
                    }}
                  >
                    {item.label}
                  </DropdownMenuItem>
                ))
              : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </ToolbarSection>,
    )
  }

  if (extras && extras.length > 0) {
    sections.push(
      <ToolbarSection key="extras">
        {extras.map((action) => (
          <ToolbarActionButton key={action.id} action={action} />
        ))}
      </ToolbarSection>,
    )
  }

  if (hasList) {
    sections.push(
      <ToolbarSection key="lista">
        {novo ? <NovoButton novo={novo} /> : null}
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
        {reload ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={reloadTooltip}
                disabled={reloadDisabled}
                onClick={reload}
              >
                <RefreshCw className={dataTableIconClassName} aria-hidden />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{reloadTooltip}</TooltipContent>
          </Tooltip>
        ) : null}
      </ToolbarSection>,
    )
  }

  if (info) {
    sections.push(
      <ToolbarSection key="info">
        <InfoButton info={info} modalId={infoModalId} />
      </ToolbarSection>,
    )
  }

  if (sections.length === 0) return null

  return <div className="ml-auto flex flex-wrap items-center gap-4">{sections}</div>
}
