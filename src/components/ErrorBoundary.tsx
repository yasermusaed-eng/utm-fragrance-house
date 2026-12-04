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
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={this.handleDismiss}
        >
          <div
            className="surface-modal rounded-[10px] border border-[#D4AF37]/40 max-w-sm w-full p-5 space-y-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-[#F6E3B4] font-cinzel text-sm font-bold">
                <WarningCircle className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
                <span>{this.props.title || 'View interrupted'}</span>
              </div>
              <button
                type="button"
                onClick={this.handleDismiss}
                aria-label="Close"
                className="w-11 h-11 rounded-lg bg-[#240710] border border-[#D4AF37]/30 text-[#F6E3B4] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs text-[#D8C7B8] leading-relaxed">
              Something went wrong while opening this view. You can close it or reload the page.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={this.handleDismiss}
                className="flex-1 min-h-[44px] px-4 rounded-lg btn-gold-outline text-xs uppercase tracking-wider cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 min-h-[44px] px-4 rounded-lg btn-gold-primary text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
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
      <div className="min-h-screen bg-[#0e0205] text-[#f5ede4] flex items-center justify-center p-6">
        <div className="surface-modal rounded-[10px] border border-[#D4AF37]/40 max-w-md w-full p-6 space-y-4 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-[#240710] border border-[#D4AF37]/40 text-[#D4AF37] mx-auto">
            <WarningCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-cinzel text-xl font-bold text-[#F6E3B4]">
            Something went wrong
          </h1>
          <p className="text-sm text-[#D8C7B8] leading-relaxed">
            The page hit an unexpected error. Reload to restore your session safely.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="w-full min-h-[48px] px-6 rounded-lg btn-gold-primary text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowClockwise className="w-4 h-4" aria-hidden="true" />
            <span>Reload</span>
          </button>
        </div>
      </div>
    );
  }
}
