import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Download, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  confirmReset: boolean;
}

const STORAGE_KEY = 'aarambh_state_v1';

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, confirmReset: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true, confirmReset: false };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error handled gracefully by the recovery screen.
  }

  private handleDownloadRaw = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || '{}';
      const blob = new Blob([raw], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `aarambh-recovery-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore download failure
    }
  };

  private handleRetry = () => {
    this.setState({ hasError: false, confirmReset: false });
  };

  private handleReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage failure
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen w-full app-aura-light flex items-center justify-center p-5">
        <div className="w-full max-w-[390px] glass-elevated rounded-3xl p-6 text-center space-y-4">
          <h1 className="font-display text-2xl text-[#24302a] dark:text-[#f2f0fa]">
            Something paused unexpectedly
          </h1>
          <p className="text-sm text-[#59675f] dark:text-[#b9bdd8] leading-relaxed">
            Your local data has not been erased. You can try loading again or download a backup copy first.
          </p>

          <div className="space-y-2.5 pt-1">
            <button
              onClick={this.handleRetry}
              className="w-full min-h-[48px] rounded-full bg-[#587f68] dark:bg-[#9ecbb0] text-white dark:text-[#14172b] text-sm font-medium"
            >
              Try again
            </button>

            <button
              onClick={this.handleDownloadRaw}
              className="w-full min-h-[48px] rounded-full glass-panel text-sm font-medium text-[#24302a] dark:text-[#f2f0fa] flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download backup</span>
            </button>

            {!this.state.confirmReset ? (
              <button
                onClick={() => this.setState({ confirmReset: true })}
                className="w-full min-h-[44px] rounded-full text-xs text-[#a85c5c] dark:text-[#e8a3a3] flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset local data</span>
              </button>
            ) : (
              <div className="rounded-2xl p-3 bg-[#f9e7e4] dark:bg-[#3e2831] space-y-2">
                <p className="text-xs text-[#6f3a38] dark:text-[#f4ceca]">
                  This erases all identities, logs, letters, and journal entries on this device.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => this.setState({ confirmReset: false })}
                    className="min-h-[40px] rounded-xl bg-white/80 dark:bg-white/10 text-xs font-medium text-[#24302a] dark:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={this.handleReset}
                    className="min-h-[40px] rounded-xl bg-[#a85c5c] text-white text-xs font-medium"
                  >
                    Yes, reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
}
