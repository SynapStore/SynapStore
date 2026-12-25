import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("MedLedger UI error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 text-center">
            <h1 className="text-xl font-semibold text-slate-900">
              This page could not be displayed
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Reload the page. If the problem continues, confirm the API URL and
              try again.
            </p>
            <button
              type="button"
              className="mt-6 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white"
              onClick={() => window.location.assign("/")}
            >
              Return to overview
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
