/** Run one animation loop only when the document and its section are visible. */
export function startVisibleAnimation(
  element: Element,
  frame: (timestamp: number) => void,
  canRun: () => boolean = () => true,
  onResume: () => void = () => {},
) {
  let visible = true
  let disposed = false
  let frameId: number | null = null

  const allowed = () => !disposed && visible && !document.hidden && canRun()
  const tick = (timestamp: number) => {
    frameId = null
    if (!allowed()) return
    frame(timestamp)
    if (allowed()) frameId = requestAnimationFrame(tick)
  }
  const refresh = () => {
    if (!allowed()) {
      if (frameId !== null) cancelAnimationFrame(frameId)
      frameId = null
    } else if (frameId === null) {
      onResume()
      frameId = requestAnimationFrame(tick)
    }
  }
  const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(
    ([entry]) => { visible = entry.isIntersecting; refresh() },
    { rootMargin: '200px 0px' },
  )
  observer?.observe(element)
  document.addEventListener('visibilitychange', refresh)
  refresh()
  return {
    refresh,
    dispose() {
      disposed = true
      refresh()
      observer?.disconnect()
      document.removeEventListener('visibilitychange', refresh)
    },
  }
}
