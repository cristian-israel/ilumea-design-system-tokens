import { UIProvider } from '@cristian-israel/ilumea_ui'
import type { ReactNode } from 'react'

import { ActionDialogProvider } from '../actions/action-dialog'
import { FileViewerProvider } from '../file-viewer/file-viewer-provider'
import { PermissionsProvider } from '../permissions/permissions-provider'
import type { PermissionCheck } from '../permissions/types'
import { PreloaderProvider } from '../preloader/preloader-provider'
import type { PreloaderProviderProps } from '../preloader/types'

export type AppKitProviderProps = {
  children: ReactNode
  /** Função de checagem de permissões injetada pelo projeto. */
  can: PermissionCheck
  /** Caminho atual da rota (ex.: `location.pathname`), usado pelo PreloaderProvider. */
  currentPath?: string
  /** Função de navegação do roteador, usada por overlays e preloader. */
  onNavigate?: (to: string, options?: { replace?: boolean }) => void | Promise<void>
  /** Override opcional para `redirectOnClose` dos overlays (padrão: `onNavigate(path, { replace: true })`). */
  onOverlayRedirect?: (path: string) => void
  /** Configurações do PreloaderProvider (exceto `children`, `currentPath` e `onNavigate`). */
  preloader?: Omit<PreloaderProviderProps, 'children' | 'currentPath' | 'onNavigate'>
}

export function AppKitProvider({
  children,
  can,
  currentPath,
  onNavigate,
  onOverlayRedirect,
  preloader,
}: AppKitProviderProps) {
  const handleOverlayRedirect =
    onOverlayRedirect ??
    (onNavigate ? (path: string) => void onNavigate(path, { replace: true }) : undefined)

  return (
    <ActionDialogProvider>
      <UIProvider onOverlayRedirect={handleOverlayRedirect}>
        <PermissionsProvider can={can}>
          <PreloaderProvider
            currentPath={currentPath}
            onNavigate={onNavigate}
            {...preloader}
          >
            <FileViewerProvider>{children}</FileViewerProvider>
          </PreloaderProvider>
        </PermissionsProvider>
      </UIProvider>
    </ActionDialogProvider>
  )
}

