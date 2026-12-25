import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let readable = error.message || 'Đã xảy ra lỗi không mong muốn.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed?.error) {
        readable = `Lỗi dữ liệu (${parsed.operationType || 'unknown'}): ${parsed.error}`;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: readable };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-dvh w-full items-center justify-center bg-[#F4F3EF] p-6 text-[#14171F]">
          <div className="w-full max-w-md border border-[#081228]/15 bg-white p-6 shadow-xl">
            <div className="flex items-center gap-3 text-rose-700">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h1 className="font-display text-lg font-extrabold italic uppercase">
                Không thể hiển thị thiệp mời
              </h1>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#43536E]">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 flex h-10 w-full items-center justify-center gap-2 bg-[#126BFF] px-4 font-display text-xs font-extrabold italic tracking-[0.08em] text-white uppercase hover:bg-[#0D59DB] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Tải lại trang</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
