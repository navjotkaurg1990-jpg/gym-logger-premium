"use client";

import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4">
          <h2 className="text-2xl font-bold text-color-danger">Something went wrong</h2>
          <p className="text-color-text-secondary">{this.state.error?.message}</p>
          <button 
            onClick={() => {
              this.setState({ hasError: false });
              window.location.reload();
            }}
            className="px-6 py-3 bg-color-accent text-color-text-on-accent rounded-xl font-bold shadow-btn active:shadow-btn-pressed hover:shadow-btn-hover"
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
