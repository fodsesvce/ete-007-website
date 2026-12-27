import { useEffect, useRef, useState } from 'react'

const PREFERENCE_KEY = 'ete-background-music'

type MusicStatus = 'playing' | 'paused' | 'unavailable'

export default function useBackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null)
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
    if (!mutedByChoice) {
      // Browsers may reject autoplay; the user can start playback with the button.
      void audio.play().catch(() => {})
    }
    return () => { audio.pause() }
  }, [])

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (!audio.paused) {
      audio.pause()
      remember('off')
    } else {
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
