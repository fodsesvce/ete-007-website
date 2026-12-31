import { Component, type ReactNode } from 'react'
import './gallery/GalleryErrorBoundary.css'

type Props = { children: ReactNode; section?: string; id?: string }

export default class SectionRecovery extends Component<Props, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    const { section, id } = this.props
    return (
      <div id={id} className="gallery-recovery" role="alert">
        <h2>{section ?? 'ETE 007'} could not load.</h2>
        <button type="button" onClick={() => {
          if (section) this.setState({ failed: false })
          else window.location.reload()
        }}>{section ? 'Try again' : 'Reload page'}</button>
      </div>
    )
  }
}
