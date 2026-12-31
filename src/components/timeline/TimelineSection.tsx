import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './TimelineSection.css'

const phases = [
  { number: '01', label: 'PHASE 01', title: 'ROUND 1 SUBMISSIONS OPEN', description: 'Round 1 submissions open.', desktop: 52, mobile: 48 },
  { number: '02', label: 'PHASE 02', title: 'ROUND 1 CONCLUDES', description: 'Conclusion of Round 1 submissions.', desktop: 97, mobile: 110 },
  { number: '03', label: 'PHASE 03', title: 'ONLINE SCREENING', description: 'Online screening takes place.', desktop: 137, mobile: 134 },
  { number: '04', label: 'PHASE 04', title: 'ROUND 1 RESULTS ANNOUNCED', description: 'Round 1 results are announced.', desktop: 187, mobile: 187 },
  { number: '05', label: 'PHASE 05', title: 'HACKATHON BEGINS', description: 'The 24-hour hackathon begins.', desktop: 238, mobile: 243 },
]

const FADE_MS = 300
const LOAD_TIMEOUT_MS = 15000

function framePath(index: number, mobile: boolean) {
  const frame = index < 0 ? 1 : mobile ? phases[index].mobile : phases[index].desktop
  return `/images/Timeline/${mobile ? 'mobile/' : ''}ezgif-frame-${String(frame).padStart(3, '0')}.webp`
}

type Direction = 'left' | 'right'
type PendingImage = { index: number; src: string }

export default function TimelineSection() {
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches)
  const [activePhase, setActivePhase] = useState(-1)
  const [pending, setPending] = useState<PendingImage | null>(null)
  const [loadingDirection, setLoadingDirection] = useState<Direction | null>(null)
  const [failedPhase, setFailedPhase] = useState<number | null>(null)
  const busyRef = useRef(false)
  const requestRef = useRef(0)
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const loadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const activePhaseRef = useRef(-1)
  activePhaseRef.current = activePhase

  useEffect(() => {
    const media = window.matchMedia('(max-width: 768px)')
    const cancelTransition = () => {
      requestRef.current += 1
      if (fadeTimerRef.current !== null) clearTimeout(fadeTimerRef.current)
      if (loadTimerRef.current !== null) clearTimeout(loadTimerRef.current)
      fadeTimerRef.current = null
      loadTimerRef.current = null
      busyRef.current = false
    }
    const updateScreenSize = () => {
      cancelTransition()
      setPending(null)
      setLoadingDirection(null)
      setFailedPhase(null)
      setIsMobile(media.matches)
    }
    if (media.addEventListener) media.addEventListener('change', updateScreenSize)
    else media.addListener(updateScreenSize)
    return () => {
      cancelTransition()
      if (media.removeEventListener) media.removeEventListener('change', updateScreenSize)
      else media.removeListener(updateScreenSize)
    }
  }, [])

  const navigate = (direction: Direction) => {
    if (busyRef.current) return
    const nextIndex = activePhaseRef.current + (direction === 'right' ? 1 : -1)
    if (nextIndex < -1 || nextIndex >= phases.length) return

    busyRef.current = true
    setLoadingDirection(direction)
    setFailedPhase(null)
    const request = ++requestRef.current
    const src = framePath(nextIndex, isMobile)
    const image = new Image()
    image.decoding = 'async'

    const fail = () => {
      if (request !== requestRef.current) return
      requestRef.current += 1
      if (loadTimerRef.current !== null) clearTimeout(loadTimerRef.current)
      loadTimerRef.current = null
      busyRef.current = false
      setLoadingDirection(null)
      setFailedPhase(nextIndex)
    }

    image.onload = () => {
      if (request !== requestRef.current) return
      if (loadTimerRef.current !== null) clearTimeout(loadTimerRef.current)
      loadTimerRef.current = null
      setLoadingDirection(null)
      setPending({ index: nextIndex, src })
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      fadeTimerRef.current = setTimeout(() => {
        if (request !== requestRef.current) return
        activePhaseRef.current = nextIndex
        setActivePhase(nextIndex)
        setPending(null)
        busyRef.current = false
        fadeTimerRef.current = null
      }, reducedMotion ? 0 : FADE_MS)
    }
    image.onerror = fail
    loadTimerRef.current = setTimeout(fail, LOAD_TIMEOUT_MS)
    image.src = src
  }

  const isIntro = activePhase === -1
  const currentPhase = isIntro ? null : phases[activePhase]
  const isBusy = loadingDirection !== null || pending !== null

  return (
    <section className="timeline-section" id="timeline">
      <div className="timeline-slide">
        <img
          key={framePath(activePhase, isMobile)}
          src={framePath(activePhase, isMobile)}
          alt={isIntro ? 'ETE 7.0 classified timeline opening' : `Timeline ${currentPhase?.label}`}
          className="timeline-background-image"
          loading="lazy"
          draggable={false}
          decoding="async"
          onError={(event) => { event.currentTarget.style.visibility = 'hidden' }}
        />
        {pending && (
          <img
            key={pending.src}
            src={pending.src}
            alt=""
            aria-hidden="true"
            className="timeline-background-image timeline-fade-image"
            draggable={false}
          />
        )}
        <div className="timeline-dark-overlay" />
      </div>

      <div className="timeline-top-bar">
        <span className="timeline-brand">EASE THE ERROR</span>
        <span className="timeline-classification">CLASSIFIED // TIMELINE</span>
      </div>

      <div className="timeline-bottom-content">
        <div className="timeline-slide-information">
          <span className="timeline-slide-label">{isIntro ? 'CLASSIFIED DOSSIER' : currentPhase?.label}</span>
          <h2>{isIntro ? 'THE MISSION' : currentPhase?.title}</h2>
          <p>{isIntro ? 'Five phases. One mission. Follow the trail.' : currentPhase?.description}</p>
        </div>
        <div className="timeline-slide-counter">
          <span>{isIntro ? 'INTRO' : currentPhase?.number}</span>
          <span className="timeline-counter-divider">/</span>
          <span>05</span>
        </div>
      </div>

      {!isIntro && (
        <button type="button" className="timeline-arrow timeline-arrow-left" onClick={() => navigate('left')}
          disabled={isBusy} aria-label={loadingDirection === 'left' ? 'Loading previous timeline phase' : 'Previous timeline phase'}
          aria-busy={loadingDirection === 'left'}>
          {loadingDirection === 'left' ? <span className="timeline-arrow-spinner" aria-hidden="true" /> : <ChevronLeft size={27} strokeWidth={1.5} />}
        </button>
      )}
      {activePhase < phases.length - 1 && (
        <button type="button" className="timeline-arrow timeline-arrow-right" onClick={() => navigate('right')}
          disabled={isBusy} aria-label={loadingDirection === 'right' ? 'Loading next timeline phase' : 'Next timeline phase'}
          aria-busy={loadingDirection === 'right'}>
          {loadingDirection === 'right' ? <span className="timeline-arrow-spinner" aria-hidden="true" /> : <ChevronRight size={27} strokeWidth={1.5} />}
        </button>
      )}
      {failedPhase !== null && (
        <div className="timeline-load-error">
          <p role="status">Could not load the image. Please try the arrow again.</p>
          <button type="button" onClick={() => {
            activePhaseRef.current = failedPhase
            setActivePhase(failedPhase)
            setFailedPhase(null)
          }}>Continue without image</button>
        </div>
      )}
      <div className="timeline-bottom-line">
        <span className="timeline-bottom-progress" style={{ width: isIntro ? '0%' : `${(activePhase / (phases.length - 1)) * 100}%` }} />
      </div>
    </section>
  )
}
