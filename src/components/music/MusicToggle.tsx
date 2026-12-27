import { Volume2, VolumeX } from 'lucide-react'
import './MusicToggle.css'

type Props = { status: 'playing' | 'paused' | 'unavailable'; toggle: () => void }

export default function MusicToggle({ status, toggle }: Props) {
  const playing = status === 'playing'
  const label = playing ? 'Mute background music' : status === 'unavailable' ? 'Background music unavailable' : 'Play background music'
  return (
    <button className="music-toggle" type="button" onClick={toggle} aria-label={label} title={label} aria-pressed={playing}>
      {playing ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
    </button>
  )
}
