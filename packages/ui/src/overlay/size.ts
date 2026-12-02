export const overlaySizes = ['sm', 'md', 'lg', 'xl', 'full', 'viewer'] as const

export type OverlaySize = (typeof overlaySizes)[number]

export const overlayModalSizeClass: Record<OverlaySize, string> = {
  sm: 'w-full max-w-[min(24rem,calc(100%-2rem))]',
  md: 'w-full max-w-[min(32rem,calc(100%-2rem))]',
  lg: 'w-full max-w-[min(48rem,calc(100%-2rem))]',
  xl: 'w-full max-w-[min(64rem,calc(100%-2rem))]',
  full: 'w-[min(90vw,90rem)] max-w-[min(90vw,90rem)]',
  viewer: 'h-[min(92vh,56rem)] w-[min(96vw,90rem)] max-w-[min(96vw,90rem)]',
}

export const sheetSizes = ['sm', 'md', 'lg', 'xl'] as const

export type SheetSize = (typeof sheetSizes)[number]

export const overlaySheetSizeClass: Record<SheetSize, string> = {
  sm: 'w-full max-w-[min(22rem,calc(100%-2rem))]',
  md: 'w-full max-w-[min(28rem,calc(100%-2rem))]',
  lg: 'w-full max-w-[min(36rem,calc(100%-2rem))]',
  xl: 'w-full max-w-[min(48rem,calc(100%-2rem))]',
}
