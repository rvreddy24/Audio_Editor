import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  onResetHome?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  isChunkError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      isChunkError: false,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const msg = error?.message || 'An unexpected rendering error occurred.';
    const isChunkError =
      /Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError/i.test(
        msg
      );
    return {
      hasError: true,
      errorMessage: msg,
      isChunkError,
    };
  }

  private suppressAdsOnError() {
    if (typeof document === 'undefined') return;
    try {
      document
        .querySelectorAll(
          'script[src*="adsbygoogle"], script[src*="googlesyndication.com"], ins.adsbygoogle, .adsbygoogle, meta[name="google-adsense-account"]'
        )
        .forEach((node) => node.remove());
    } catch {
      // Ignore DOM cleanup issues during error fallback rendering
    }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    this.suppressAdsOnError();
    console.error('Workstation ErrorBoundary caught error:', error, info.componentStack);
  }

  componentDidUpdate(_prevProps: ErrorBoundaryProps, prevState: ErrorBoundaryState) {
    if (this.state.hasError && !prevState.hasError) {
      this.suppressAdsOnError();
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReturnHome = () => {
    this.setState({ hasError: false, errorMessage: '', isChunkError: false });
    if (this.props.onResetHome) {
      this.props.onResetHome();
    } else {
      window.location.href = '/';
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center shadow-sm space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {this.state.isChunkError
                  ? 'Workstation Module Update Required'
                  : 'Something went wrong'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {this.state.isChunkError
                  ? 'A newer version of this tool was deployed or your network briefly interrupted while loading this module. Reload the page to fetch the latest version.'
                  : this.state.errorMessage}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reload Page</span>
              </button>
              <button
                type="button"
                onClick={this.handleReturnHome}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Return Home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
