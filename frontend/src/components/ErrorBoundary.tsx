import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Keep the details in the console for debugging. The UI stays calm and recoverable.
    console.error('DevTrack UI error', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-ink-900 px-6 text-center">
          <p className="eyebrow mb-3">Unexpected error</p>
          <h1 className="font-display text-2xl font-bold text-white">This view could not be displayed.</h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-400">
            Reload the page to return to DevTrack. Your saved session and demo progress stay in this browser.
          </p>
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={() => window.location.reload()} className="btn-primary">
              Reload DevTrack
            </button>
            <a href="/" className="btn-secondary">
              Back to home
            </a>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
