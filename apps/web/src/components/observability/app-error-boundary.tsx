"use client";

import { Component, type ReactNode } from "react";
import { trackClientError } from "@udc/analytics";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    trackClientError({
      surface: "react_error_boundary",
      code: error.name?.slice(0, 64) || "Error",
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <h1 className="text-xl font-semibold text-stone-900">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Try refreshing the page. Your files were not uploaded to our servers
            for local tools.
          </p>
          <button
            type="button"
            className="mt-6 rounded-full bg-stone-900 text-white px-6 py-2.5 text-sm min-h-[44px]"
            onClick={() => this.setState({ hasError: false })}
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
