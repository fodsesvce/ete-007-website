import { Component, type ReactNode } from 'react'
import './GalleryErrorBoundary.css'

type Props = { children: ReactNode }
type State = { failed: boolean }

// Isolate a failed lazy import or render so other website sections remain usable.
export default class GalleryErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="gallery-recovery" role="alert">
          <p className="gallery-recovery-label">ETE 007 / GALLERY</p>
          <h2>The gallery could not load.</h2>
          <p>Check your connection or reload the page to try the latest version.</p>
          <button type="button" onClick={() => window.location.reload()}>
            RELOAD PAGE
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
