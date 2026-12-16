import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ArrowClockwise, WarningCircle, X } from '@phosphor-icons/react';

interface ErrorBoundaryProps {
  children: ReactNode;
  variant?: 'page' | 'overlay';
  onReset?: () => void;
  title?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[NUZA ErrorBoundary]', error, info.componentStack);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleDismiss = () => {
    this.setState({ hasError: false, message: '' });
    this.props.onReset?.();
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.variant === 'overlay') {
      return (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label={this.props.title || 'Overlay error'}
          className="editorial-scope fixed inset-0 z-50 bg-[var(--obsidian)]/40 flex items-center justify-center p-4"
          onClick={this.handleDismiss}
        >
          <div
            className="bg-[var(--white)] text-[var(--obsidian)] border border-[var(--line)] max-w-sm w-full p-6 space-y-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-[var(--burgundy)] editorial-heading text-sm font-bold uppercase tracking-[0.08em]">
                <WarningCircle className="w-5 h-5" aria-hidden="true" />
                <span>{this.props.title || 'View interrupted'}</span>
              </div>
              <button
                type="button"
                onClick={this.handleDismiss}
                aria-label="Close"
                className="w-11 h-11 border border-[var(--line)] text-[var(--obsidian)] hover:text-[var(--burgundy)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <p className="editorial-small text-[var(--muted)] leading-relaxed">
              Something went wrong while opening this view. You can close it or reload the page.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={this.handleDismiss}
                className="editorial-btn editorial-btn-secondary flex-1"
              >
                Close
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="editorial-btn editorial-btn-primary flex-1"
              >
                <ArrowClockwise className="w-4 h-4" aria-hidden="true" />
                <span>Reload</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="editorial-scope min-h-screen bg-[var(--white)] text-[var(--obsidian)] flex items-center justify-center p-6">
        <div className="bg-[var(--cream)] border border-[var(--line)] max-w-md w-full p-8 space-y-4 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-[var(--white)] border border-[var(--line)] text-[var(--burgundy)] mx-auto">
            <WarningCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="editorial-h3 uppercase tracking-[0.06em] font-bold text-[var(--obsidian)]">
            Something went wrong
          </h1>
          <p className="editorial-small text-[var(--muted)] leading-relaxed">
            The page hit an unexpected error. Reload to restore your session safely.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="editorial-btn editorial-btn-primary w-full"
          >
            <ArrowClockwise className="w-4 h-4" aria-hidden="true" />
            <span>Reload</span>
          </button>
        </div>
      </div>
    );
  }
}
