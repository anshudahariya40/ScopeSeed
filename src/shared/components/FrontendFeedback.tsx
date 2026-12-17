import { Component, type ReactNode } from "react";
import { usePWA } from "../context/PWAContext";

export function ConnectivityNotice() {
  const { isOnline } = usePWA();
  return (
    <div role="status" className="connectivity-notice" hidden={isOnline}>
      You are offline. Loaded sample work can still be reviewed. Analysis and
      account services need a connection. Keep this tab open to preserve unsaved
      work.
    </div>
  );
}

export class FrontendErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="frontend-recovery" role="alert">
        <h1>This view could not be displayed</h1>
        <p>
          Your saved drafts have not been cleared. Try opening the view again,
          or return home.
        </p>
        <button type="button" onClick={() => this.setState({ failed: false })}>
          Try again
        </button>
        <a href="/">Return home</a>
        <p>
          Returning home reloads the app. Unsaved work that exists only in
          memory may be lost.
        </p>
      </main>
    );
  }
}
