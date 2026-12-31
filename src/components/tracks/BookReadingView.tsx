
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, BookOpen, X } from 'lucide-react'
import type { Track } from './trackData'
import './BookReadingView.css'

interface BookReadingViewProps {
  track: Track
  onClose: () => void
}

export default function BookReadingView({
  track,
  onClose,
}: BookReadingViewProps) {
  const [activeProblem, setActiveProblem] = useState(0)
  const [cover, setCover] = useState<'responsive' | 'original' | 'unavailable'>('responsive')

  const problem = track.problems[activeProblem]

  useEffect(() => {
    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleEscape)
    }
  }, [onClose])

  useEffect(() => {
    setActiveProblem(0)
  }, [track.id])

  const goToPrevious = () => {
    setActiveProblem((current) =>
      current === 0 ? track.problems.length - 1 : current - 1,
    )
  }

  const goToNext = () => {
    setActiveProblem((current) =>
      current === track.problems.length - 1 ? 0 : current + 1,
    )
  }

  return createPortal(
    <div
      className="ete-reading-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ete-reading-title"
    >
      <div className="ete-reading-toolbar">
        <button
          className="ete-reading-back"
          type="button"
          onClick={onClose}
        >
          <ArrowLeft size={16} />
          <span>BACK TO TRACKS</span>
        </button>

        <div className="ete-reading-edition">
          ETE 007 <span>/</span> TRACK DOSSIER
        </div>

        <button
          className="ete-reading-close"
          type="button"
          onClick={onClose}
          aria-label="Close reading view"
        >
          <X size={19} />
        </button>
      </div>

      <div className="ete-reading-content">
        <header className="ete-reading-header">
          <div className="ete-reading-kicker">
            <span className="ete-reading-kicker-line" />
            TRACK {track.number} / {track.subtitle}
          </div>

          <h2 id="ete-reading-title">{track.title}</h2>
          <p>{track.description}</p>
        </header>

        <div className="ete-reading-layout">
          {/* LEFT: PROBLEM DOSSIER */}
          <div className="ete-reading-left">
            {problem ? (
            <>
            <div className="ete-reading-paper">
              <div className="ete-reading-paper-top">
                <div className="ete-reading-paper-label">
                  <BookOpen size={15} />
                  <span>PROBLEM STATEMENT</span>
                </div>

                <span className="ete-reading-problem-id">
                  {problem.id}
                </span>
              </div>

              <div className="ete-reading-problem">
                <div className="ete-reading-problem-count">
                  CHALLENGE {String(activeProblem + 1).padStart(2, '0')}
                  <span>
                    {' '} / {String(track.problems.length).padStart(2, '0')}
                  </span>
                </div>

                <h3>{problem.title}</h3>

                <div className="ete-reading-section">
                  <span className="ete-reading-section-label">BACKGROUND</span>
                  {problem.background.split('\n\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>

                <div className="ete-reading-objective">
                  <span className="ete-reading-section-label">DESCRIPTION</span>
                  {problem.description.split('\n\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>

                <div className="ete-reading-meta">
                  <span className="ete-reading-section-label">CATEGORY</span>
                  <span>{problem.category}</span>
                </div>
              </div>

              <div className="ete-reading-paper-footer">
                <span>FODSE · ETE 007</span>
                <span>CLASSIFIED / FOR PARTICIPANTS</span>
              </div>
            </div>

            {/* PROBLEM NAVIGATION */}
            <div className="ete-reading-navigation">
              <button
                type="button"
                className="ete-reading-nav-button"
                onClick={goToPrevious}
                disabled={track.problems.length <= 1}
              >
                <ArrowLeft size={16} />
                <span>PREVIOUS</span>
              </button>

              <div
                className="ete-reading-dots"
                aria-label="Problem statement navigation"
              >
                {track.problems.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`ete-reading-dot ${
                      index === activeProblem ? 'active' : ''
                    }`}
                    onClick={() => setActiveProblem(index)}
                    aria-label={`View challenge ${index + 1}`}
                    aria-current={
                      index === activeProblem ? 'step' : undefined
                    }
                  />
                ))}
              </div>

              <button
                type="button"
                className="ete-reading-nav-button"
                onClick={goToNext}
                disabled={track.problems.length <= 1}
              >
                <span>NEXT</span>
                <ArrowRight size={16} />
              </button>
            </div>

            </>
            ) : (
              <div className="ete-reading-paper">
                <div className="ete-reading-problem">
                  <h3>{track.id === 'open-track' ? 'Open Track' : 'Problem statements'}</h3>
                  <p>{track.id === 'open-track'
                    ? 'Identify your own real-world problem and propose an innovative solution beyond the predefined problem statements.'
                    : 'Problem statements will be shared here when available.'}</p>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: SELECTED TRACK BOOK — DESKTOP ONLY */}
          <aside className="ete-reading-book-panel ete-reading-book-panel-desktop">
            <div className="ete-reading-book-label">
              <span>VOLUME {track.number}</span>
              <span>CLASSIFIED FILE</span>
            </div>

            {cover !== 'unavailable' && <div className="ete-reading-book-frame">
              <img
                src={track.coverImage}
                srcSet={cover === 'responsive'
                  ? `${track.coverImage.replace('/tracks/', '/tracks/v1-640/')} 640w, ${track.coverImage} 1066w`
                  : undefined}
                sizes="370px"
                alt={`${track.title} book cover`}
                loading="lazy"
                decoding="async"
                className="ete-reading-book-cover"
                draggable={false}
                onError={(event) => {
                  setCover(event.currentTarget.currentSrc.endsWith(track.coverImage) || cover === 'original'
                    ? 'unavailable'
                    : 'original')
                }}
              />
            </div>}

            <div className="ete-reading-book-caption">
              <span>ETE 007 / OPERATION: INNOVATION</span>
              <h3>{track.shortTitle}</h3>
              <p>{track.subtitle}</p>
            </div>
          </aside>
        </div>
      </div>
    </div>,
    document.body,
  )
}

