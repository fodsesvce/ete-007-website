
import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Menu,
  X,
  ChevronRight,
  Crosshair,
  Download,
} from 'lucide-react'

import AboutSection from './components/about/AboutSection'
import TimelineSection from './components/timeline/TimelineSection'
import TracksSection from './components/tracks/TracksSection'
import ContactSection from './components/contact/ContactSection'
import FaqSection from './components/faq/FaqSection'
import RegistrationPage from './components/registration/RegistrationPage'
import GalleryErrorBoundary from './components/gallery/GalleryErrorBoundary'
import useBackgroundMusic from './components/music/useBackgroundMusic'
import MusicToggle from './components/music/MusicToggle'
import SectionRecovery from './components/SectionRecovery'


import './App.css'
import './components/gallery/GalleryLoading.css'
import './site-footer.css'

const GallerySection = lazy(() => import('./components/gallery/GallerySection'))

function GalleryLoading() {
  return (
    <div className="gallery-loading gallery-loading-placeholder" role="status">
      <span className="gallery-loading-spinner" aria-hidden="true" />
      <span>Preparing the gallery...</span>
    </div>
  )
}

function DeferredGallery() {
  const ref = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(() => !('IntersectionObserver' in window))

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReady(true)
        observer.disconnect()
      }
    }, { rootMargin: '800px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div id="gallery" ref={ref} className="gallery-container">
      {ready ? (
        <GalleryErrorBoundary>
          <Suspense fallback={<GalleryLoading />}><GallerySection /></Suspense>
        </GalleryErrorBoundary>
      ) : <GalleryLoading />}
    </div>
  )
}

const navigation = [
  'ABOUT',
  'TIMELINE',
  'TRACKS',
  'GALLERY',
  'FAQ',
  'CONTACT',
  'REGISTER',
]

function App() {
  const [path, setPath] = useState(() => window.location.pathname.replace(/\/$/, '') || '/')
  useEffect(() => {
    const syncRoute = () => setPath(window.location.pathname.replace(/\/$/, '') || '/')
    window.addEventListener('popstate', syncRoute)
    return () => window.removeEventListener('popstate', syncRoute)
  }, [])

  const navigate = (url: '/' | '/register') => {
    window.history.pushState(null, '', url)
    setPath(url)
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }
  const routeLink = (event: MouseEvent<HTMLAnchorElement>, url: '/' | '/register') => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(url)
  }
  return path === '/register'
    ? <RegistrationPage onHomeClick={(event) => routeLink(event, '/')} />
    : <MainSite openRegistration={() => navigate('/register')} onRegisterClick={(event) => routeLink(event, '/register')} />
}

function MainSite({ openRegistration, onRegisterClick }: {
  openRegistration: () => void
  onRegisterClick: (event: MouseEvent<HTMLAnchorElement>) => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [heroFailed, setHeroFailed] = useState(false)
  const music = useBackgroundMusic()
  // Store section navigation in browser history so Back retraces visited sections.
  useEffect(() => {
    const showCurrentSection = () => {
      const id = window.location.hash.slice(1)
      if (navigation.some(item => item.toLowerCase() === id)) {
        document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' })
      } else if (!id || id === 'home') {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      }
      setMenuOpen(false)
    }
    const frame = requestAnimationFrame(showCurrentSection)
    window.addEventListener('popstate', showCurrentSection)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('popstate', showCurrentSection) }
  }, [])
  const scrollToSection = (section: string) => {
    const id = section.toLowerCase()
    const target = document.getElementById(id)
    if (!target) return
    if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`)
    target.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    })
    setMenuOpen(false)
  }

  return (
    <>
      <audio ref={music.audioRef} src="/audio/ete-background.mp3" loop preload="none"
        onPlay={music.onPlay} onPause={music.onPause} onError={music.onError} />
      <main className="ete-site">

        {/* =========================================
            GLOBAL NAVIGATION
        ========================================= */}

        <header className="navbar">

          <a
            className="brand"
            href="#home"
            aria-label="ETE 007 Home"
            onClick={(event) => {
              event.preventDefault()
              scrollToSection('home')
            }}
          >
            <div className="brand-logo">
              ETE<span>007</span>
            </div>

            <div className="brand-divider" />

            <div className="brand-description">
              <strong>Ease The Error</strong>
              <span>7th Edition</span>
            </div>
          </a>

          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.filter((item) => item !== 'REGISTER').map((item) => (
              <button
                key={item}
                onClick={() => item === 'REGISTER' ? openRegistration() : scrollToSection(item)}
                className="nav-link"
              >
                {item}
              </button>
            ))}
          </nav>

          <div className="navbar-actions">
            <a className="register-cta register-cta-desktop" href="/register" onClick={onRegisterClick}>
              <span>REGISTER NOW</span><Crosshair size={19} aria-hidden="true" />
            </a>
            <span className="navbar-music-desktop"><MusicToggle status={music.status} toggle={music.toggle} /></span>
            <span className="navbar-music-mobile"><MusicToggle status={music.status} toggle={music.toggle} /></span>
            <button
              className="mobile-menu-button"
              onClick={() => setMenuOpen((previous) => !previous)}
              aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          </div>

        </header>

        {/* =========================================
            MOBILE NAVIGATION
        ========================================= */}

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              id="mobile-navigation"
              className="mobile-nav"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              {navigation.map((item, index) => (
                <motion.button
                  key={item}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.04 }}
                  onClick={() => item === 'REGISTER' ? openRegistration() : scrollToSection(item)}
                >
                  {item}
                  <ChevronRight size={15} />
                </motion.button>
              ))}

            </motion.nav>
          )}
        </AnimatePresence>

        <section className={`landing${heroFailed ? ' landing-image-failed' : ''}`} id="home" aria-labelledby="landing-title" style={{ position: 'relative' }}>
          <div className="landing-artwork">
            <div className="landing-scene">
              <picture>
                <source media="(max-width: 900px)" srcSet="/images/hero-mobile.webp" />
                <img src="/images/hero-desktop.webp" alt="" className="landing-image" fetchPriority="high"
                  onLoad={() => setHeroFailed(false)} onError={() => setHeroFailed(true)} />
              </picture>
              <button className="landing-artwork-button" type="button" aria-label="Explore the operation" onClick={() => scrollToSection('ABOUT')}>
                {heroFailed && 'Explore the operation'}
              </button>
              <a className="landing-template-desktop" href="/templates/ETE-7.0.pdf" download="ETE-7.0.pdf">
                <span>DOWNLOAD PPT TEMPLATE</span><ChevronRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <a className="register-cta landing-template-mobile" href="/templates/ETE-7.0.pdf" download="ETE-7.0.pdf">
            <span>DOWNLOAD PPT TEMPLATE</span><Download size={16} aria-hidden="true" />
          </a>
          <a className="register-cta register-cta-mobile" href="/register" onClick={onRegisterClick} style={{ position: 'absolute' }}>
            <span>REGISTER NOW</span><Crosshair size={16} aria-hidden="true" />
          </a>
          <h1 className="landing-accessible-title" id="landing-title">ETE 007</h1>
        </section>
        {/* =========================================
            ABOUT — INTELLIGENCE HEADQUARTERS
        ========================================= */}

        <SectionRecovery id="about" section="About"><AboutSection /></SectionRecovery>

        {/* =========================================
            REMAINING WEBSITE SECTIONS
        ========================================= */}

        {navigation.slice(1).map((item, index) => {

          if (item === 'TIMELINE') {
            return <SectionRecovery key={item} id="timeline" section="The timeline"><TimelineSection /></SectionRecovery>
          }

          if (item === 'TRACKS') {
            return <SectionRecovery key={item} id="tracks" section="The tracks"><TracksSection /></SectionRecovery>
          }

          if (item === 'GALLERY') {
            return <DeferredGallery key={item} />
          }

          if (item === 'CONTACT') {
            return <SectionRecovery key={item} id="contact" section="Contact"><ContactSection /></SectionRecovery>
          }

          if (item === 'FAQ') {
            return <SectionRecovery key={item} id="faq" section="The FAQ"><FaqSection /></SectionRecovery>
          }

          if (item === 'REGISTER') return null

          return (
            <section
              className="placeholder-section"
              id={item.toLowerCase()}
              key={item}
            >
              <span>
                {String(index + 2).padStart(2, '0')} / CLASSIFIED SECTION
              </span>

              <h2>{item}</h2>

              <p>Intelligence information is being prepared.</p>
            

        </section>
          )
        })}

        <footer className="site-footer" aria-label="Site footer">
          <div className="site-footer-inner">
            <div><a className="site-footer-brand" href="#home">ETE <span>007</span></a><p>Ease The Error <span>/</span> 7th Edition</p></div>
            <nav className="site-footer-nav" aria-label="Footer navigation">
              <a href="#about" onClick={(event) => { event.preventDefault(); scrollToSection('about') }}>ABOUT</a><a href="#tracks" onClick={(event) => { event.preventDefault(); scrollToSection('tracks') }}>TRACKS</a><a href="#gallery" onClick={(event) => { event.preventDefault(); scrollToSection('gallery') }}>GALLERY</a><a href="#contact" onClick={(event) => { event.preventDefault(); scrollToSection('contact') }}>CONTACT</a><a href="/register" onClick={onRegisterClick}>REGISTER</a>
            </nav>
          </div>
          <div className="site-footer-bottom"><span>FODSE / SVCE</span><span>ETE 007 — EASE THE ERROR</span></div>
        </footer>
      </main>
    </>
  )
}

export default App














