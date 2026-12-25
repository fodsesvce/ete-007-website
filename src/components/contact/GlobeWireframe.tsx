import { useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import useContactReducedMotion from './useContactReducedMotion'
import { geoGraticule10, geoOrthographic, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { FeatureCollection, Geometry } from 'geojson'
import type { GeometryCollection, Topology } from 'topojson-specification'

// Adapted from the supplied GlobeWireframe: retain the orthographic wireframe
// used by the Contact layout; omit the unused map-morph and city-tour options.
export default function GlobeWireframe() {
  const containerRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ id: number; x: number; y: number } | null>(null)
  const [world, setWorld] = useState<FeatureCollection<Geometry> | null>(null)
  const [mapError, setMapError] = useState(false)
  const [rotation, setRotation] = useState<[number, number]>([-78, -12])
  const [visible, setVisible] = useState(false)
  const [pageVisible, setPageVisible] = useState(() => !document.hidden)
  const [dragging, setDragging] = useState(false)
  const [paused, setPaused] = useState(false)
  const reducedMotion = useContactReducedMotion()

  useEffect(() => {
    const controller = new AbortController()
    fetch('/maps/countries-110m.json', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('World map unavailable')
        return response.json() as Promise<Topology<{ countries: GeometryCollection }>>
      })
      .then((atlas) => setWorld(feature(atlas, atlas.objects.countries)))
      .catch(() => { if (!controller.signal.aborted) setMapError(true) })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.1 })
    if (containerRef.current) observer.observe(containerRef.current)
    const onVisibility = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  useEffect(() => {
    if (!visible || !pageVisible || paused || dragging || reducedMotion) return
    let frame = 0
    let last = 0
    const animate = (time: number) => {
      frame = requestAnimationFrame(animate)
      if (!last) { last = time; return }
      const elapsed = time - last
      if (elapsed < 1000 / 30) return
      last = time
      setRotation(([lon, lat]) => [(lon + Math.min(elapsed, 100) * 0.012) % 360, lat])
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [visible, pageVisible, paused, dragging, reducedMotion])

  const drawing = useMemo(() => {
    const projection = geoOrthographic().scale(268).translate([300, 300]).rotate(rotation).precision(0.3)
    const path = geoPath(projection)
    return {
      countries: world?.features.map((country) => ({ id: country.id, path: path(country) ?? '' })) ?? [],
      graticule: path(geoGraticule10()) ?? '',
      outline: path({ type: 'Sphere' }) ?? '',
    }
  }, [rotation, world])

  const finishDrag = (event: PointerEvent<SVGSVGElement>) => {
    dragRef.current = null
    setDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }

  return (
    <div className="contact-globe" ref={containerRef}>
      <div className="contact-globe-crop">
        <svg
          viewBox="0 0 600 600"
          className={`contact-globe-svg ${dragging ? 'is-dragging' : ''}`}
          role="group"
          aria-label="World globe. Drag with a mouse or use arrow keys to rotate."
          tabIndex={0}
          onKeyDown={(event) => {
            const direction = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[event.key]
            if (!direction) return
            event.preventDefault()
            event.stopPropagation()
            setPaused(true)
            setRotation(([lon, lat]) => [lon + direction[0], Math.max(-80, Math.min(80, lat + direction[1]))])
          }}
          onPointerDown={(event) => {
            // Leave touch gestures to normal page scrolling.
            if (event.pointerType !== 'mouse' || event.button !== 0) return
            dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
            event.currentTarget.setPointerCapture(event.pointerId)
            setDragging(true)
          }}
          onPointerMove={(event) => {
            const drag = dragRef.current
            if (!drag || drag.id !== event.pointerId) return
            const dx = event.clientX - drag.x
            const dy = event.clientY - drag.y
            dragRef.current = { ...drag, x: event.clientX, y: event.clientY }
            setRotation(([lon, lat]) => [lon + dx * 0.4, Math.max(-80, Math.min(80, lat - dy * 0.4))])
          }}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onLostPointerCapture={() => { dragRef.current = null; setDragging(false) }}
        >
          <path className="contact-globe-grid" d={drawing.graticule} />
          {drawing.countries.map((country, index) => <path key={country.id ?? index} d={country.path} />)}
          <path className="contact-globe-outline" d={drawing.outline} />
        </svg>
      </div>
      <div className="contact-globe-footer">
        <span>{mapError ? 'World map unavailable.' : 'GLOBAL COMMUNICATIONS / ETE 007'}</span>
        
      </div>
    </div>
  )
}

