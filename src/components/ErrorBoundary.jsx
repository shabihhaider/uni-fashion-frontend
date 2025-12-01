import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorCount: 0
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error Boundary caught an error:', error, errorInfo);
    
    this.setState(prevState => ({
      error,
      errorInfo,
      errorCount: prevState.errorCount + 1
    }));

    // Log to error reporting service in production
    if (process.env.NODE_ENV === 'production') {
      // Example: logErrorToService(error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-editorial-gradient-alt flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-surface border border-border-color rounded-lg shadow-xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-500/10 to-orange-500/10 border-b border-border-color px-6 py-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <h1 className="font-serif text-2xl text-text-primary">Something went wrong</h1>
                  <p className="text-sm text-text-secondary">
                    We've encountered an unexpected error
                  </p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="px-6 py-6 space-y-4">
              <p className="text-text-secondary font-light leading-relaxed">
                We're sorry for the inconvenience. The application encountered an error and couldn't continue. 
                This has been logged and we'll look into it.
              </p>

              {/* Error Details (Dev Mode) */}
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-sm">
                  <summary className="cursor-pointer font-medium text-red-600 dark:text-red-400 mb-2">
                    Error Details (Development Only)
                  </summary>
                  <div className="space-y-2 text-xs font-mono">
                    <div>
                      <strong className="text-red-700 dark:text-red-300">Error:</strong>
                      <pre className="mt-1 p-2 bg-red-100 dark:bg-red-900/30 rounded overflow-x-auto text-red-800 dark:text-red-200">
                        {this.state.error.toString()}
                      </pre>
                    </div>
                    {this.state.errorInfo && (
                      <div>
                        <strong className="text-red-700 dark:text-red-300">Stack Trace:</strong>
                        <pre className="mt-1 p-2 bg-red-100 dark:bg-red-900/30 rounded overflow-x-auto text-red-800 dark:text-red-200 max-h-64">
                          {this.state.errorInfo.componentStack}
                        </pre>
                      </div>
                    )}
                  </div>
                </details>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  onClick={this.handleReset}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-accent hover:bg-accent-dark text-background transition-all text-sm tracking-wider uppercase font-medium"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </button>
                
                <button
                  onClick={this.handleReload}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-border-color hover:border-accent transition-all text-sm tracking-wider uppercase"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reload Page
                </button>
                
                <button
                  onClick={this.handleGoHome}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-border-color hover:border-accent transition-all text-sm tracking-wider uppercase"
                >
                  <Home className="w-4 h-4" />
                  Go Home
                </button>
              </div>

              {/* Additional Help */}
              <div className="mt-6 pt-6 border-t border-border-color">
                <p className="text-xs text-text-muted text-center">
                  If this problem persists, please{' '}
                  <a href="#" className="text-accent hover:text-accent-dark underline">
                    contact support
                  </a>
                  {' '}or check our{' '}
                  <a href="#" className="text-accent hover:text-accent-dark underline">
                    status page
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;