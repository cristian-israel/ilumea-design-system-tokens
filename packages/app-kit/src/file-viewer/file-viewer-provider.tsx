import { useEffect, type ReactNode } from 'react'

import { FileViewerManager } from './file-viewer-manager'
import { useFileViewerStore, type FileViewerFetchBlob } from './store'

export function FileViewerProvider({
  children,
  fetchBlob,
}: {
  children: ReactNode
  /** Fetch customizado (auth, API interna). Sem isso, usa `fetch(url)` / File local. */
  fetchBlob?: FileViewerFetchBlob
}) {
  useEffect(() => {
    useFileViewerStore.getState().setFetchBlob(fetchBlob ?? null)
    return () => useFileViewerStore.getState().setFetchBlob(null)
  }, [fetchBlob])

  return (
    <>
      {children}
      <FileViewerManager />
    </>
  )
}
