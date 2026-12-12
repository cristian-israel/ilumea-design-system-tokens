import { useCallback } from 'react'

import { useActionDialog } from '../actions/action-dialog'
import {
  useFileViewerStore,
  useOpenFileViewer,
  type FileViewerItem,
  type FileViewerKind,
} from './store'

export type OpenFileViewerFeedbackOptions = {
  initialIndex?: number
  /**
   * Mensagem do ActionDialog enquanto baixa.
   * Default conforme o tipo: "Carregando imagem…", "Carregando PDF…", "Carregando arquivo…".
   */
  pendingLabel?: string
  /**
   * Prefetch antes de abrir o viewer (ActionDialog pending; sem sucesso).
   * - `current` (padrão): só o item do índice inicial
   * - `all`: todos os itens
   * - `false`: abre na hora (loading fica dentro do viewer)
   */
  prefetch?: 'current' | 'all' | false
}

function guessKind(item: FileViewerItem): FileViewerKind {
  if (item.kind) return item.kind
  const name = (item.name || item.url || '').toLowerCase()
  if (/\.(png|jpe?g|gif|webp|svg)(\?|$)/.test(name) || name.startsWith('data:image')) {
    return 'imagem'
  }
  if (/\.pdf(\?|$)/.test(name) || name.startsWith('data:application\/pdf')) return 'pdf'
  if (item.file?.type.startsWith('image/')) return 'imagem'
  if (item.file?.type === 'application/pdf') return 'pdf'
  return 'outro'
}

function defaultPendingLabel(kind: FileViewerKind) {
  if (kind === 'imagem') return 'Carregando imagem...'
  if (kind === 'pdf') return 'Carregando PDF...'
  return 'Carregando arquivo...'
}

function needsRemoteFetch(item: FileViewerItem) {
  return Boolean(item.url && !item.blobUrl && !item.file)
}

async function prefetchItem(item: FileViewerItem): Promise<FileViewerItem> {
  if (!needsRemoteFetch(item)) return item
  const fetchBlob = useFileViewerStore.getState().fetchBlob
  if (!fetchBlob) {
    throw new Error(
      'FileViewer sem fetchBlob autenticado. Passe fileViewerFetchBlob no AppKitProvider.',
    )
  }
  const kind = guessKind(item)
  const blob = await fetchBlob({ ...item, kind })
  const typed =
    kind === 'pdf' &&
    blob.type !== 'application/pdf' &&
    (!blob.type ||
      blob.type === 'application/octet-stream' ||
      blob.type === 'binary/octet-stream')
      ? new Blob([blob], { type: 'application/pdf' })
      : blob
  return {
    ...item,
    kind,
    blobUrl: URL.createObjectURL(typed),
  }
}

/**
 * Abre o FileViewer com feedback opcional via ActionDialog (pending + erro; sem sucesso).
 * Serve para imagem, PDF e outros — o host só injeta `fileViewerFetchBlob`.
 */
export function useOpenFileViewerFeedback() {
  const open = useOpenFileViewer()
  const action = useActionDialog()

  const openWithFeedback = useCallback(
    (
      input: FileViewerItem | FileViewerItem[],
      options?: OpenFileViewerFeedbackOptions,
    ) => {
      const items = (Array.isArray(input) ? input : [input]).map((item) => ({
        ...item,
        kind: guessKind(item),
      }))
      const initialIndex = Math.min(
        Math.max(0, options?.initialIndex ?? 0),
        Math.max(0, items.length - 1),
      )
      const prefetchMode = options?.prefetch ?? 'current'
      const current = items[initialIndex]
      const pendingLabel =
        options?.pendingLabel ?? defaultPendingLabel(current?.kind ?? 'outro')

      if (prefetchMode === false || !items.some(needsRemoteFetch)) {
        open(items, initialIndex)
        return
      }

      void action.run({ pending: pendingLabel }, async () => {
        const prepared: FileViewerItem[] =
          prefetchMode === 'all'
            ? await Promise.all(items.map((item) => prefetchItem(item)))
            : items.map((item, idx) => item)
        if (prefetchMode !== 'all') {
          prepared[initialIndex] = await prefetchItem(items[initialIndex]!)
        }
        open(prepared, initialIndex)
      })
    },
    [action, open],
  )

  return { open: openWithFeedback, busy: action.busy }
}
