import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

/** Catches render-time exceptions in a route or shell and offers a retry reset. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('AURI boundary caught error:', error, info);
    }
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <section className="auri-error-card" role="alert">
          <h2 className="auri-heading-md">
            {this.props.fallbackTitle ?? 'This view could not open'}
          </h2>
          <p className="auri-text-muted">
            Your saved data is safe. Try reloading this view.
          </p>
          {import.meta.env.DEV && this.state.errorMessage ? (
            <pre className="auri-dev-error">{this.state.errorMessage}</pre>
          ) : null}
          <button
            type="button"
            className="auri-btn auri-btn-primary"
            onClick={this.handleReset}
          >
            Try again
          </button>
        </section>
      );
    }
    return this.props.children;
  }
}
