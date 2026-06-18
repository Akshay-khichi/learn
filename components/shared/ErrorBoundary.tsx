'use client';

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  error: Error | null;
}

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onError?: (error: Error) => void;
}

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[NEXORA ErrorBoundary]', error, info.componentStack);
    this.props.onError?.(error);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    if (this.props.fallback) return this.props.fallback;

    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] text-center px-6 glass-card rounded-2xl border border-red-400/15 bg-red-400/5">
        <AlertTriangle size={28} className="text-red-400 mb-4" />
        <h3 className="font-semibold text-primary mb-2">Something went wrong</h3>
        <p className="text-sm text-muted mb-6 max-w-xs">
          {this.state.error?.message ?? 'An unexpected error occurred.'}
        </p>
        <button onClick={this.handleReset} className="btn-ghost flex items-center gap-2">
          <RefreshCw size={14} /> Try again
        </button>
      </div>
    );
  }
}

// Async error page boundary (Next.js app router)
export function PageError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
      <AlertTriangle size={36} className="text-red-400 mb-4" />
      <h2 className="text-xl font-bold text-primary mb-2">Page Error</h2>
      <p className="text-sm text-muted mb-6 max-w-sm">{error.message}</p>
      <button onClick={reset} className="btn-primary flex items-center gap-2">
        <RefreshCw size={14} /> Reload page
      </button>
    </div>
  );
}
