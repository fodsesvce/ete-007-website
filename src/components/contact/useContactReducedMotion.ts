import { useSyncExternalStore } from 'react'

const query = '(prefers-reduced-motion: reduce)'
const subscribe = (callback: () => void) => {
  const media = window.matchMedia(query)
  if (!media.addEventListener) {
    media.addListener(callback)
    return () => media.removeListener(callback)
  }
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}
const getSnapshot = () => window.matchMedia(query).matches

export default function useContactReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, () => true)
}
