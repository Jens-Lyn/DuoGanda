import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-uganda-white p-4">
          <div className="w-full max-w-md text-center">
            <div className="mb-4 flex justify-center gap-1">
              <div className="h-3 w-12 rounded-full bg-uganda-black" />
              <div className="h-3 w-12 rounded-full bg-uganda-yellow" />
              <div className="h-3 w-12 rounded-full bg-uganda-red" />
            </div>
            <p className="mb-2 text-4xl">🦜</p>
            <h1 className="mb-2 text-2xl font-bold text-uganda-black">
              Something went wrong
            </h1>
            <p className="mb-6 text-sm text-uganda-grey">
              {this.state.error?.message ?? 'An unexpected error occurred.'}
            </p>
            <button
              onClick={() => window.location.href = '/'}
              className="w-full rounded-xl bg-uganda-red py-3 font-bold text-white"
            >
              Return to Path
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
