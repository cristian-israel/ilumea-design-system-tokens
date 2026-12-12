import { UIProvider } from '@cristian-israel/ilumea_ui'
import type { ReactNode } from 'react'

import { ActionDialogProvider } from '../actions/action-dialog'
import { AppUpdateProvider } from '../app-update/app-update-provider'
import type { AppUpdateConfig } from '../app-update/types'
import { FileViewerProvider } from '../file-viewer/file-viewer-provider'
import type { FileViewerFetchBlob } from '../file-viewer/store'
import { PermissionsProvider } from '../permissions/permissions-provider'
import type { PermissionCheck } from '../permissions/types'
import { PreloaderProvider } from '../preloader/preloader-provider'
import type { PreloaderProviderProps } from '../preloader/types'

export type AppKitProviderProps = {
  children: ReactNode
  /** Função de checagem de permissões injetada pelo projeto. */
  can: PermissionCheck
  /** Caminho atual da rota (ex.: `location.pathname`), usado pelo PreloaderProvider e AppUpdateProvider. */
  currentPath?: string
  /** Função de navegação do roteador, usada por overlays e preloader. */
  onNavigate?: (to: string, options?: { replace?: boolean }) => void | Promise<void>
  /** Override opcional para `redirectOnClose` dos overlays (padrão: `onNavigate(path, { replace: true })`). */
  onOverlayRedirect?: (path: string) => void
  /** Configurações do PreloaderProvider (exceto `children`, `currentPath` e `onNavigate`). */
  preloader?: Omit<PreloaderProviderProps, 'children' | 'currentPath' | 'onNavigate'>
  /**
   * Fetch autenticado do FileViewer. Sem isso o viewer usa `fetch(url)` cru —
   * em SPAs Vite isso devolve `index.html` para paths `/v1/...` sem `/api`.
   */
  fileViewerFetchBlob?: FileViewerFetchBlob
  /** Configurações do monitoramento suave de versão (`false` desativa). */
  appUpdate?: AppUpdateConfig | false
}

export function AppKitProvider({
  children,
  can,
  currentPath,
  onNavigate,
  onOverlayRedirect,
  preloader,
  fileViewerFetchBlob,
  appUpdate,
}: AppKitProviderProps) {
  const handleOverlayRedirect =
    onOverlayRedirect ??
    (onNavigate ? (path: string) => void onNavigate(path, { replace: true }) : undefined)

  return (
    <AppUpdateProvider currentPath={currentPath} config={appUpdate}>
      <ActionDialogProvider>
        <UIProvider onOverlayRedirect={handleOverlayRedirect}>
          <PermissionsProvider can={can}>
            <PreloaderProvider
              currentPath={currentPath}
              onNavigate={onNavigate}
              {...preloader}
            >
              <FileViewerProvider fetchBlob={fileViewerFetchBlob}>
                {children}
              </FileViewerProvider>
            </PreloaderProvider>
          </PermissionsProvider>
        </UIProvider>
      </ActionDialogProvider>
    </AppUpdateProvider>
  )
}

