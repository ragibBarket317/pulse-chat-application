"use client";

import { Component, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
}
interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    // In production this is where you'd forward to an error-tracking service.
    console.error("Unhandled UI error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen flex-col items-center justify-center gap-4 bg-ink-950 px-6 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-danger-500/10 text-danger-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-lg text-paper-50">
              Something went wrong
            </h1>
            <p className="mt-1 max-w-sm text-sm text-paper-200/60">
              This screen hit an unexpected error. Reloading usually fixes it.
            </p>
          </div>
          <Button onClick={() => window.location.reload()}>Reload</Button>
        </div>
      );
    }
    return this.props.children;
  }
}
