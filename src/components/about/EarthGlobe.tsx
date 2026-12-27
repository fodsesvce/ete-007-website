
export default function EarthGlobe() {
  return (
    <div
      className="earth-visual"
      role="img"
      aria-label="Cinematic geographical Earth visualization highlighting India and SVCE campus"
    >
      <img
        src="/images/about/earth-globe.webp"
        alt="Earth globe highlighting India and SVCE campus"
        className="earth-static-image"
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    </div>
  )
}
