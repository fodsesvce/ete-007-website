
import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './TimelineSection.css'

// --------------------------------------------------
// TIMELINE PHASES
// --------------------------------------------------

const desktopPhases = [
  {
    number: '01',
    frame: 52,
    label: 'PHASE 01',
    title: 'ROUND 1 SUBMISSIONS OPEN',
    description: 'Round 1 submissions open.',
  },
  {
    number: '02',
    frame: 97,
    label: 'PHASE 02',
    title: 'ROUND 1 CONCLUDES',
    description: 'Conclusion of Round 1 submissions.',
  },
  {
    number: '03',
    frame: 137,
    label: 'PHASE 03',
    title: 'FINALISTS ANNOUNCED',
    description: 'Shortlisted finalists are announced.',
  },
  {
    number: '04',
    frame: 187,
    label: 'PHASE 04',
    title: 'THE HACKATHON BEGINS',
    description: 'Commencement of the 24-hour hackathon.',
  },
  {
    number: '05',
    frame: 238,
    label: 'PHASE 05',
    title: 'MISSION COMPLETE',
    description:
      'The hackathon concludes, followed by the awards ceremony.',
  },
]

const mobilePhases = [
  {
    number: '01',
    frame: 48,
    label: 'PHASE 01',
    title: 'ROUND 1 SUBMISSIONS OPEN',
    description: 'Round 1 submissions open.',
  },
  {
    number: '02',
    frame: 110,
    label: 'PHASE 02',
    title: 'ROUND 1 CONCLUDES',
    description: 'Conclusion of Round 1 submissions.',
  },
  {
    number: '03',
    frame: 134,
    label: 'PHASE 03',
    title: 'FINALISTS ANNOUNCED',
    description: 'Shortlisted finalists are announced.',
  },
  {
    number: '04',
    frame: 187,
    label: 'PHASE 04',
    title: 'THE HACKATHON BEGINS',
    description: 'Commencement of the 24-hour hackathon.',
  },
  {
    number: '05',
    frame: 243,
    label: 'PHASE 05',
    title: 'MISSION COMPLETE',
    description:
      'The hackathon concludes, followed by the awards ceremony.',
  },
]

// --------------------------------------------------
// CONFIGURATION
// --------------------------------------------------

const DESKTOP_INTRO_IMAGE = '/images/Timeline/ezgif-frame-001.webp'
const MOBILE_INTRO_FRAME = 1

const FRAME_RATE = 50
const FRAME_INTERVAL = 1000 / FRAME_RATE

const PRELOAD_CONCURRENCY = 3
const MAX_CACHED_FRAMES = 70

type CachedFrame = {
  image: HTMLImageElement
  promise: Promise<boolean>
  loaded: boolean
}

const frameCache = new Map<string, CachedFrame>()
const pinnedFrames = new Set<string>()

// --------------------------------------------------
// FRAME PATHS
// --------------------------------------------------

function getFramePath(frame: number, isMobile: boolean) {
  const filename = `ezgif-frame-${String(frame).padStart(3, '0')}.webp`

  return isMobile
    ? `/images/Timeline/mobile/${filename}`
    : `/images/Timeline/${filename}`
}

// --------------------------------------------------
// CACHE MANAGEMENT
// --------------------------------------------------

function touchCache(path: string, cached: CachedFrame) {
  frameCache.delete(path)
  frameCache.set(path, cached)
}

function trimFrameCache() {
  while (frameCache.size > MAX_CACHED_FRAMES) {
    let removed = false

    for (const [path, cached] of frameCache) {
      if (!cached.loaded || pinnedFrames.has(path)) continue

      frameCache.delete(path)
      removed = true
      break
    }

    if (!removed) break
  }
}

function pinFrameRange(
  startFrame: number,
  endFrame: number,
  isMobile: boolean
) {
  pinnedFrames.clear()

  const direction = endFrame >= startFrame ? 1 : -1

  for (
    let frame = startFrame;
    direction > 0 ? frame <= endFrame : frame >= endFrame;
    frame += direction
  ) {
    pinnedFrames.add(getFramePath(frame, isMobile))
  }
}

function unpinFrames() {
  pinnedFrames.clear()
  trimFrameCache()
}

// --------------------------------------------------
// LOAD AND DECODE A FRAME
// --------------------------------------------------

function preloadFrame(
  frame: number,
  isMobile: boolean
): Promise<boolean> {
  const path = getFramePath(frame, isMobile)
  const existing = frameCache.get(path)

  if (existing) {
    touchCache(path, existing)
    return existing.promise
  }

  const image = new Image()
  image.decoding = 'async'

  let resolveLoad!: (success: boolean) => void

  const loadPromise = new Promise<boolean>((resolve) => {
    resolveLoad = resolve
  })

  let settled = false

  const finish = async (success: boolean) => {
    if (settled) return

    settled = true

    if (success && typeof image.decode === 'function') {
      try {
        await image.decode()
      } catch {
        // Some browsers reject decode even when the image is usable.
      }
    }

    resolveLoad(success)
  }

  const promise = loadPromise.then((success) => {
    const entry = frameCache.get(path)

    if (!success) {
      frameCache.delete(path)
      return false
    }

    if (entry) {
      entry.loaded = true
      touchCache(path, entry)
    }

    trimFrameCache()
    return true
  })

  frameCache.set(path, {
    image,
    promise,
    loaded: false,
  })

  image.onload = () => {
    void finish(image.naturalWidth > 0)
  }

  image.onerror = () => {
    void finish(false)
  }

  image.src = path

  if (image.complete) {
    void finish(image.naturalWidth > 0)
  }

  return promise
}

// --------------------------------------------------
// CONTROLLED FRAME PRELOADING
// --------------------------------------------------

function preloadFrameRangeInBackground(
  startFrame: number,
  endFrame: number,
  isMobile: boolean
) {
  const direction = endFrame >= startFrame ? 1 : -1
  const totalFrames = Math.abs(endFrame - startFrame)

  if (totalFrames === 0) return () => {}

  let nextFrame = startFrame + direction
  let cancelled = false

  const worker = async () => {
    while (!cancelled) {
      const frame = nextFrame

      if (
        direction > 0
          ? frame > endFrame
          : frame < endFrame
      ) {
        return
      }

      nextFrame += direction

      await preloadFrame(frame, isMobile)
    }
  }

  const workerCount = Math.min(PRELOAD_CONCURRENCY, totalFrames)

  void Promise.all(
    Array.from({ length: workerCount }, () => worker())
  )

  // Stops workers from starting additional image requests.
  return () => {
    cancelled = true
  }
}

async function loadFramesWithConcurrency(
  frames: number[],
  isMobile: boolean,
  concurrency: number,
  isCurrent: () => boolean
) {
  const results: boolean[] = new Array(frames.length).fill(false)
  let nextIndex = 0

  const worker = async () => {
    while (isCurrent()) {
      const index = nextIndex++

      if (index >= frames.length) return

      results[index] = await preloadFrame(frames[index], isMobile)
    }
  }

  const workerCount = Math.min(concurrency, frames.length)

  await Promise.all(
    Array.from({ length: workerCount }, () => worker())
  )

  return results
}

// --------------------------------------------------
// MAIN TIMELINE COMPONENT
// --------------------------------------------------

export default function TimelineSection() {
  const [isMobile, setIsMobile] = useState(false)
  const [currentFrame, setCurrentFrame] = useState(1)
  const [activePhase, setActivePhase] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [loadingDirection, setLoadingDirection] = useState<'left' | 'right' | null>(null)

  const imageRef = useRef<HTMLImageElement>(null)

  const currentFrameRef = useRef(1)
  const activePhaseRef = useRef(-1)

  const transitionIdRef = useRef(0)
  const isBusyRef = useRef(false)

  currentFrameRef.current = currentFrame
  activePhaseRef.current = activePhase

  const phases = isMobile ? mobilePhases : desktopPhases
  const isIntro = activePhase === -1

  const currentPhase = isIntro
    ? null
    : phases[activePhase]

  const isBusy = isPlaying || loadingDirection !== null

  // --------------------------------------------------
  // SCREEN SIZE DETECTION
  // --------------------------------------------------

  useEffect(() => {
    const media = window.matchMedia('(max-width: 768px)')

    const updateScreenSize = () => {
      const mobile = media.matches
      const phase = activePhaseRef.current

      const phaseList = mobile ? mobilePhases : desktopPhases

      const frame =
        phase === -1
          ? mobile
            ? MOBILE_INTRO_FRAME
            : 1
          : phaseList[phase].frame

      // Invalidate any transition using the previous frame set.
      transitionIdRef.current += 1
      isBusyRef.current = false

      currentFrameRef.current = frame

      setIsMobile(mobile)
      setCurrentFrame(frame)
      setIsPlaying(false)
      setLoadingDirection(null)
    }

    updateScreenSize()

    media.addEventListener('change', updateScreenSize)

    return () => {
      media.removeEventListener('change', updateScreenSize)

      transitionIdRef.current += 1
      isBusyRef.current = false
    }
  }, [])

  // --------------------------------------------------
  // PRELOAD THE FIRST PHASE
  // --------------------------------------------------

  useEffect(() => {
    void preloadFrame(phases[0].frame, isMobile)
  }, [isMobile])

  // --------------------------------------------------
  // PRELOAD THE UPCOMING TRANSITION
  // --------------------------------------------------

  useEffect(() => {
    if (isPlaying) return
    if (activePhase < 0) return
    if (activePhase >= phases.length - 1) return

    const currentMilestone = phases[activePhase].frame
    const nextMilestone = phases[activePhase + 1].frame

    const cancelPreload = preloadFrameRangeInBackground(
      currentMilestone,
      nextMilestone,
      isMobile
    )

    return cancelPreload
  }, [activePhase, isMobile, isPlaying])

  // --------------------------------------------------
  // PROGRESSIVE FRAME TRANSITION
  // --------------------------------------------------

  const transitionTo = async (
    nextPhase: number,
    startFrame: number,
    endFrame: number
  ) => {
    if (isBusyRef.current) return

    isBusyRef.current = true

    const transitionId = ++transitionIdRef.current
    const direction = endFrame >= startFrame ? 1 : -1

    setIsPlaying(true)
    setLoadingDirection(direction > 0 ? 'right' : 'left')
    setActivePhase(nextPhase)

    if (startFrame === endFrame) {
      currentFrameRef.current = endFrame
      setCurrentFrame(endFrame)
      setIsPlaying(false)
      setLoadingDirection(null)
      isBusyRef.current = false
      return
    }

    pinFrameRange(startFrame, endFrame, isMobile)

    try {
      const frameNumbers: number[] = []

      for (
        let frame = startFrame;
        direction > 0 ? frame <= endFrame : frame >= endFrame;
        frame += direction
      ) {
        frameNumbers.push(frame)
      }

      // Load frames in small batches instead of starting every
      // image request simultaneously.
      const loadedFrames = await loadFramesWithConcurrency(
        frameNumbers,
        isMobile,
        PRELOAD_CONCURRENCY,
        () => transitionId === transitionIdRef.current
      )

      if (transitionId !== transitionIdRef.current) return

      setLoadingDirection(null)

      if (loadedFrames.some((loaded) => !loaded)) {
        console.warn('Some timeline frames could not be loaded.')
      }

      const playableFrames = frameNumbers.filter(
        (_, index) => loadedFrames[index]
      )

      if (playableFrames.length === 0) {
        console.error('No timeline frames were available for playback.')
        return
      }

      let frameIndex = 0
      let previousTimestamp = 0
      let animationId = 0

      const displayFrame = (frame: number) => {
        const path = getFramePath(frame, isMobile)
        const cached = frameCache.get(path)

        if (!cached?.loaded || !imageRef.current) return false

        touchCache(path, cached)
        imageRef.current.src = cached.image.src

        currentFrameRef.current = frame

        return true
      }

      // Show the first successfully loaded frame.
      displayFrame(playableFrames[0])
      frameIndex = 1

      await new Promise<void>((resolve) => {
        const animate = (timestamp: number) => {
          if (transitionId !== transitionIdRef.current) {
            cancelAnimationFrame(animationId)
            resolve()
            return
          }

          if (previousTimestamp === 0) {
            previousTimestamp = timestamp
          }

          const elapsed = timestamp - previousTimestamp

          if (elapsed >= FRAME_INTERVAL) {
            const framesToAdvance = Math.max(
              1,
              Math.floor(elapsed / FRAME_INTERVAL)
            )

            frameIndex = Math.min(
              frameIndex + framesToAdvance,
              playableFrames.length - 1
            )

            displayFrame(playableFrames[frameIndex])

            previousTimestamp = timestamp
          }

          if (frameIndex >= playableFrames.length - 1) {
            resolve()
            return
          }

          animationId = requestAnimationFrame(animate)
        }

        animationId = requestAnimationFrame(animate)
      })

      if (transitionId !== transitionIdRef.current) return

      // Use the last successfully loaded frame. Never request
      // an unavailable destination frame and risk a black screen.
      const finalFrame = playableFrames[playableFrames.length - 1]

      displayFrame(finalFrame)

      currentFrameRef.current = finalFrame
      setCurrentFrame(finalFrame)
    } finally {
      unpinFrames()

      if (transitionId === transitionIdRef.current) {
        setIsPlaying(false)
        setLoadingDirection(null)
        isBusyRef.current = false
      }
    }
  }

  // --------------------------------------------------
  // NEXT PHASE
  // --------------------------------------------------

  const goToNext = async () => {
    if (isBusyRef.current) return

    // Move from the intro to Phase 01.
    if (isIntro) {
      isBusyRef.current = true
      setLoadingDirection('right')

      const firstFrame = phases[0].frame
      const transitionId = ++transitionIdRef.current

      try {
        const loaded = await preloadFrame(firstFrame, isMobile)

        if (transitionId !== transitionIdRef.current) return

        if (!loaded) {
          console.error('Timeline opening frame could not be loaded.')
          return
        }

        const cached = frameCache.get(
          getFramePath(firstFrame, isMobile)
        )

        if (cached?.loaded && imageRef.current) {
          imageRef.current.src = cached.image.src
        }

        currentFrameRef.current = firstFrame

        setCurrentFrame(firstFrame)
        setActivePhase(0)
      } finally {
        if (transitionId === transitionIdRef.current) {
          setLoadingDirection(null)
          isBusyRef.current = false
        }
      }

      return
    }

    if (activePhase >= phases.length - 1) return

    const nextPhase = activePhase + 1

    await transitionTo(
      nextPhase,
      currentFrameRef.current,
      phases[nextPhase].frame
    )
  }

  // --------------------------------------------------
  // PREVIOUS PHASE
  // --------------------------------------------------

  const goToPrevious = async () => {
    if (isBusyRef.current || isIntro) return

    // Return directly to the intro from Phase 01.
    if (activePhase === 0) {
      const openingFrame = isMobile
        ? MOBILE_INTRO_FRAME
        : 1

      transitionIdRef.current += 1

      currentFrameRef.current = openingFrame

      setCurrentFrame(openingFrame)
      setActivePhase(-1)

      return
    }

    const previousPhase = activePhase - 1

    await transitionTo(
      previousPhase,
      currentFrameRef.current,
      phases[previousPhase].frame
    )
  }

  // --------------------------------------------------
  // DISPLAYED IMAGE
  // --------------------------------------------------

  const displayedImage = isIntro
    ? isMobile
      ? getFramePath(MOBILE_INTRO_FRAME, true)
      : DESKTOP_INTRO_IMAGE
    : getFramePath(currentFrame, isMobile)

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <section className="timeline-section" id="timeline">
      <div className="timeline-slide">
        <img
          ref={imageRef}
          src={displayedImage}
          alt={
            isIntro
              ? 'ETE 7.0 classified timeline opening'
              : `Timeline ${currentPhase?.label}`
          }
          className="timeline-background-image"
          loading="lazy"
          draggable={false}
          decoding="async"
        />

        <div className="timeline-dark-overlay" />
      </div>

      <div className="timeline-top-bar">
        <span className="timeline-brand">
          EASE THE ERROR
        </span>

        <span className="timeline-classification">
          CLASSIFIED // TIMELINE
        </span>
      </div>

      <div className="timeline-bottom-content">
        <div className="timeline-slide-information">
          <span className="timeline-slide-label">
            {isIntro
              ? 'CLASSIFIED DOSSIER'
              : currentPhase?.label}
          </span>

          <h2>
            {isIntro
              ? 'THE MISSION'
              : currentPhase?.title}
          </h2>

          <p>
            {isIntro
              ? 'Five phases. One mission. Follow the trail.'
              : currentPhase?.description}
          </p>
        </div>

        <div className="timeline-slide-counter">
          <span>
            {isIntro ? 'INTRO' : currentPhase?.number}
          </span>

          <span className="timeline-counter-divider">
            /
          </span>

          <span>05</span>
        </div>
      </div>

      {(!isIntro || loadingDirection === 'left') && (
        <button
          type="button"
          className="timeline-arrow timeline-arrow-left"
          onClick={goToPrevious}
          disabled={isBusy}
          aria-label={loadingDirection === 'left' ? 'Loading previous timeline phase' : 'Previous timeline phase'}
          aria-busy={loadingDirection === 'left'}
        >
          {loadingDirection === 'left' ? <span className="timeline-arrow-spinner" aria-hidden="true" /> : <ChevronLeft size={27} strokeWidth={1.5} />}
        </button>
      )}

      {(activePhase < phases.length - 1 || loadingDirection === 'right') && (
        <button
          type="button"
          className="timeline-arrow timeline-arrow-right"
          onClick={goToNext}
          disabled={isBusy}
          aria-label={loadingDirection === 'right' ? 'Loading next timeline phase' : 'Next timeline phase'}
          aria-busy={loadingDirection === 'right'}
        >
          {loadingDirection === 'right' ? <span className="timeline-arrow-spinner" aria-hidden="true" /> : <ChevronRight size={27} strokeWidth={1.5} />}
        </button>
      )}

      <div className="timeline-bottom-line">
        <span
          className="timeline-bottom-progress"
          style={{
            width: isIntro
              ? '0%'
              : `${(activePhase / (phases.length - 1)) * 100}%`,
          }}
        />
      </div>
    </section>
  )
}

