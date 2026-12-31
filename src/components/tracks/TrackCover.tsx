import { useState } from 'react'
import type { Track } from './trackData'

export default function TrackCover({ track, requested }: { track: Track; requested: boolean }) {
  const [status, setStatus] = useState<'pending' | 'loaded' | 'failed'>('pending')
  const [useOriginal, setUseOriginal] = useState(false)
  const small = track.coverImage.replace('/tracks/', '/tracks/v1-320/')
  const large = track.coverImage.replace('/tracks/', '/tracks/v1-640/')

  return (
    <>
      {(!requested || status !== 'loaded') && (
        <div className="ete-book-cover-placeholder">
          <span>ETE 007 / TRACK {track.number}</span>
          <strong>{track.shortTitle}</strong>
        </div>
      )}
      {requested && status !== 'failed' && (
        <img
          className="ete-book-cover-image"
          src={useOriginal ? track.coverImage : small}
          srcSet={useOriginal ? undefined : `${small} 320w, ${large} 640w`}
          sizes="220px"
          alt={`${track.title} track cover`}
          style={{ opacity: status === 'loaded' ? 1 : 0 }}
          decoding="async"
          loading={typeof IntersectionObserver === 'undefined' ? 'lazy' : 'eager'}
          fetchPriority="low"
          draggable={false}
          onLoad={() => setStatus('loaded')}
          onError={() => {
            setStatus(useOriginal ? 'failed' : 'pending')
            setUseOriginal(true)
          }}
        />
      )}
    </>
  )
}
