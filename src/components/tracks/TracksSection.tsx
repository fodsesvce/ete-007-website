
import { useEffect, useState } from 'react'
import BookCarousel3D from './BookCarousel3D'
import BookReadingView from './BookReadingView'
import TemplateDownload from './TemplateDownload'
import './TemplateDownload.css'
import { tracks } from './trackData'
import type { Track } from './trackData'
import './TracksSection.css'

export default function TracksSection() {
  const [readingTrack, setReadingTrack] = useState<Track | null>(null)

  useEffect(() => {
    const syncTrackFromHistory = (event: PopStateEvent) => {
      const trackId = event.state?.eteTrackId
      setReadingTrack(tracks.find((track) => track.id === trackId) ?? null)
    }
    window.addEventListener('popstate', syncTrackFromHistory)
    return () => window.removeEventListener('popstate', syncTrackFromHistory)
  }, [])

  const handleOpenTrack = (track: Track) => {
    window.history.pushState({ ...window.history.state, eteTrackId: track.id }, '', window.location.href)
    setReadingTrack(track)
  }

  const handleCloseTrack = () => {
    if (window.history.state?.eteTrackId) {
      window.history.back()
    } else {
      setReadingTrack(null)
    }
  }

  return (
    <section id="tracks" className="ete-tracks-section">
      <div className="ete-tracks-container">
        <header className="ete-tracks-header">
          <div className="ete-tracks-eyebrow">
            <span />
            THE CHALLENGE ARCHIVE
            <span />
          </div>

          <h2>
            EXPLORE THE <em>TRACKS</em>
          </h2>

          <p className="ete-tracks-intro">
            Ten tracks. One opportunity to build something meaningful.
          </p>

          <p className="ete-tracks-instruction">
            SELECT A VOLUME TO EXPLORE THE TRACK
          </p>
        </header>

        <div className="ete-template-desktop"><TemplateDownload /></div>

        <div className="ete-tracks-bookshelf">
          <BookCarousel3D
            tracks={tracks}
            readingTrack={readingTrack}
            onOpenTrack={handleOpenTrack}
            onCloseTrack={handleCloseTrack}
          />
        </div>
      </div>

      {readingTrack && (
        <BookReadingView
          track={readingTrack}
          onClose={handleCloseTrack}
        />
      )}
    </section>
  )
}