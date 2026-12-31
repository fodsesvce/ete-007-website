import { useState } from 'react'
import type { Track } from './trackData'

export default function BookCover({ track, className, show = true, priority = false, lazy = false }: {
  track: Track
  className: string
  show?: boolean
  priority?: boolean
  lazy?: boolean
}) {
  const [failedImage, setFailedImage] = useState<string>()
  if (!show || failedImage === track.coverImage) {
    return (
      <div className="ete-book-cover-art" style={{ backgroundColor: track.color, color: track.textColor }}>
        <span className="ete-book-cover-edition">ETE 007 / TRACK {track.number}</span>
        <span className="ete-book-cover-title">{track.shortTitle}</span>
      </div>
    )
  }

  return (
    <img
      className={className}
      src={track.coverImage}
      alt={track.title + ' track cover'}
      loading={lazy ? 'lazy' : 'eager'}
      fetchPriority={priority ? 'high' : 'low'}
      decoding="async"
      draggable={false}
      onError={() => setFailedImage(track.coverImage)}
    />
  )
}
