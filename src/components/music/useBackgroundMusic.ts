import { useEffect, useRef, useState } from 'react'

const PREFERENCE_KEY = 'ete-background-music'

type MusicStatus = 'playing' | 'paused' | 'unavailable'

export default function useBackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const mutedByUser = useRef(false)
  const [status, setStatus] = useState<MusicStatus>('paused')

  const remember = (value: 'on' | 'off') => {
    try { window.localStorage.setItem(PREFERENCE_KEY, value) } catch { /* Storage may be disabled. */ }
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = 0.18
    let mutedByChoice = false
    try { mutedByChoice = window.localStorage.getItem(PREFERENCE_KEY) === 'off' } catch { /* Use the default. */ }
    let active = true
    const startAfterInteraction = (event: Event) => {
      if (!active || mutedByUser.current || !audio.paused) return
      try { if (window.localStorage.getItem(PREFERENCE_KEY) === 'off') return } catch { /* Storage may be disabled. */ }
      // The music button owns its own click and must not also trigger this retry.
      const target = event.target
      if (target instanceof Element && target.closest('.music-toggle')) return
      void audio.play().catch(() => { /* Keep the control available to retry. */ })
    }
    mutedByUser.current = mutedByChoice
    if (!mutedByChoice) {
      // Audible autoplay may be blocked until the visitor interacts with the page.
      void audio.play().catch(() => {})
    }
    window.addEventListener('pointerdown', startAfterInteraction)
    window.addEventListener('keydown', startAfterInteraction)
    return () => {
      active = false
      window.removeEventListener('pointerdown', startAfterInteraction)
      window.removeEventListener('keydown', startAfterInteraction)
      audio.pause()
    }
  }, [])

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (!audio.paused) {
      mutedByUser.current = true
      audio.pause()
      remember('off')
    } else {
      mutedByUser.current = false
      void audio.play().then(() => remember('on')).catch(() => {
        // An unavailable or blocked file remains paused; the user can retry.
      })
    }
  }

  const onPlay = () => setStatus('playing')
  const onPause = () => setStatus('paused')
  const onError = () => setStatus('unavailable')

  return { audioRef, status, toggle, onPlay, onPause, onError }
}
