import { useEffect, useState } from 'react'

/** Mouse/trackpad capable of hover + precise click (right-click). False on touch phones/tablets. */
const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)'

function getMatches(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia(FINE_POINTER_QUERY).matches
}

export function useFinePointer() {
  const [matches, setMatches] = useState(getMatches)

  useEffect(() => {
    const media = window.matchMedia(FINE_POINTER_QUERY)
    const onChange = () => setMatches(media.matches)
    onChange()
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return matches
}
