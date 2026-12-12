import { create } from 'zustand'

export type FileViewerKind = 'imagem' | 'pdf' | 'outro'

export type FileViewerItem = {
  id: string
  name: string
  /** URL remota ou data URL. Se `blobUrl`/`file` vier, o fetch pode ser pulado. */
  url?: string
  blobUrl?: string
  file?: File
  kind?: FileViewerKind
  /**
   * Query/body livre para o `fetchBlob` do host (ex.: `{ modelo: 'jato-de-tinta' }`).
   * O Ilumea não interpreta — só repassa no item.
   */
  params?: Record<string, unknown>
}

export type FileViewerBlob = {
  blobUrl: string
  loading: boolean
  error?: string
  /** true quando o store criou a URL com createObjectURL (pode revogar no close). */
  owned?: boolean
}

export type FileViewerFetchBlob = (item: FileViewerItem) => Promise<Blob>

type FileViewerStore = {
  isOpen: boolean
  files: FileViewerItem[]
  blobs: Record<string, FileViewerBlob>
  currentIndex: number
  fetchBlob: FileViewerFetchBlob | null
  setFetchBlob: (fn: FileViewerFetchBlob | null) => void
  open: (input: FileViewerItem | FileViewerItem[], initialIndex?: number) => void
  close: () => void
  next: () => void
  prev: () => void
  setIndex: (index: number) => void
  fetchFile: (index: number) => Promise<void>
}

function itemKey(item: FileViewerItem) {
  return item.id || item.url || item.name
}

function guessKind(item: FileViewerItem): FileViewerKind {
  if (item.kind) return item.kind
  const name = (item.name || item.url || '').toLowerCase()
  if (/\.(png|jpe?g|gif|webp|svg)(\?|$)/.test(name) || name.startsWith('data:image')) return 'imagem'
  if (/\.pdf(\?|$)/.test(name) || name.startsWith('data:application\/pdf')) return 'pdf'
  if (item.file?.type.startsWith('image/')) return 'imagem'
  if (item.file?.type === 'application/pdf') return 'pdf'
  return 'outro'
}

async function assertNotHtmlSpa(blob: Blob, kind?: FileViewerKind): Promise<Blob> {
  if (blob.size === 0) throw new Error('Arquivo vazio')
  const prefix = (await blob.slice(0, 1024).text()).replace(/^\uFEFF/, '').trimStart()
  if (/^<!doctype\s+html\b|^<html\b|^<head\b|^<body\b/i.test(prefix)) {
    throw new Error(
      'Resposta HTML em vez do arquivo. Configure fileViewerFetchBlob / fetchBlob autenticado (evite fetch cru em SPA).',
    )
  }
  if (kind === 'pdf' && !prefix.startsWith('%PDF') && blob.type !== 'application/pdf') {
    throw new Error('A resposta não é um PDF válido.')
  }
  return blob
}

async function defaultFetch(item: FileViewerItem): Promise<Blob> {
  if (item.file) return item.file
  if (item.blobUrl) {
    const res = await fetch(item.blobUrl)
    if (!res.ok) throw new Error('Falha ao carregar arquivo')
    return assertNotHtmlSpa(await res.blob(), item.kind)
  }
  if (!item.url) throw new Error('Arquivo sem URL')
  // fetch cru em paths /v1/... numa SPA Vite devolve index.html — o host deve
  // injetar fetchBlob autenticado (ex.: axios com baseURL /api).
  if (item.url.startsWith('/') && !item.url.startsWith('/api/')) {
    throw new Error(
      'URL relativa sem fetchBlob autenticado. Passe fileViewerFetchBlob no AppKitProvider.',
    )
  }
  const res = await fetch(item.url)
  if (!res.ok) throw new Error('Falha ao carregar arquivo')
  return assertNotHtmlSpa(await res.blob(), item.kind)
}

export const useFileViewerStore = create<FileViewerStore>((set, get) => ({
  isOpen: false,
  files: [],
  blobs: {},
  currentIndex: 0,
  fetchBlob: null,
  setFetchBlob: (fn) => set({ fetchBlob: fn }),
  open: (input, initialIndex = 0) => {
    const files = (Array.isArray(input) ? input : [input]).map((item) => ({
      ...item,
      kind: guessKind(item),
    }))
    set({
      isOpen: true,
      files,
      currentIndex: Math.min(Math.max(0, initialIndex), Math.max(0, files.length - 1)),
      blobs: {},
    })
    void get().fetchFile(get().currentIndex)
  },
  close: () => {
    const { blobs } = get()
    for (const blob of Object.values(blobs)) {
      // Não revogar blobUrl externo (ex.: miniatura da página) — só URLs criadas aqui
      if (blob.owned && blob.blobUrl.startsWith('blob:')) URL.revokeObjectURL(blob.blobUrl)
    }
    set({ isOpen: false, files: [], blobs: {}, currentIndex: 0 })
  },
  next: () => {
    const { currentIndex, files } = get()
    if (currentIndex >= files.length - 1) return
    const nextIndex = currentIndex + 1
    set({ currentIndex: nextIndex })
    void get().fetchFile(nextIndex)
  },
  prev: () => {
    const { currentIndex } = get()
    if (currentIndex <= 0) return
    const prevIndex = currentIndex - 1
    set({ currentIndex: prevIndex })
    void get().fetchFile(prevIndex)
  },
  setIndex: (index) => {
    const { files } = get()
    if (index < 0 || index >= files.length) return
    set({ currentIndex: index })
    void get().fetchFile(index)
  },
  fetchFile: async (index) => {
    const { files, blobs, fetchBlob } = get()
    const item = files[index]
    if (!item) return
    const key = itemKey(item)
    if (blobs[key]?.loading) return
    if (blobs[key]?.blobUrl && !blobs[key]?.error) return

    if (item.blobUrl) {
      set((state) => ({
        blobs: {
          ...state.blobs,
          [key]: { blobUrl: item.blobUrl!, loading: false, owned: false },
        },
      }))
      return
    }

    set((state) => ({
      blobs: {
        ...state.blobs,
        [key]: { blobUrl: state.blobs[key]?.blobUrl ?? '', loading: true },
      },
    }))

    try {
      const raw = await (fetchBlob ?? defaultFetch)(item)
      const blob = fetchBlob ? await assertNotHtmlSpa(raw, item.kind) : raw
      const typed =
        item.kind === 'pdf' &&
        blob.type !== 'application/pdf' &&
        (!blob.type ||
          blob.type === 'application/octet-stream' ||
          blob.type === 'binary/octet-stream')
          ? new Blob([blob], { type: 'application/pdf' })
          : blob
      const blobUrl = URL.createObjectURL(typed)
      const previous = get().blobs[key]?.blobUrl
      if (previous && previous !== blobUrl && get().blobs[key]?.owned) {
        URL.revokeObjectURL(previous)
      }
      set((state) => ({
        blobs: { ...state.blobs, [key]: { blobUrl, loading: false, owned: true } },
      }))
    } catch (error) {
      set((state) => ({
        blobs: {
          ...state.blobs,
          [key]: {
            blobUrl: state.blobs[key]?.blobUrl || '',
            loading: false,
            error: error instanceof Error ? error.message : 'Falha ao carregar',
          },
        },
      }))
    }
  },
}))

export function useOpenFileViewer() {
  return useFileViewerStore((state) => state.open)
}
