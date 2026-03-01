// src/components/layout/ErrorBoundary.tsx
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertOctagon, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackName?: string; // 에러가 난 구역의 이름 (예: "오더 센터")
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // 다음 렌더링에서 폴백(Fallback) UI가 보이도록 상태를 업데이트합니다.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // 실제 환경에서는 Sentry, Datadog 등의 모니터링 서비스로 에러 로그를 전송합니다.
    console.error('Uncaught error in component:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center rounded-sm bg-white p-2.5 text-center shadow-sm border-l-4 border-l-red-600">
          <AlertOctagon size={20} className="mb-2 text-red-600 opacity-80" />
          <h3 className="text-xs font-bold leading-tight text-slate-800">
            {this.props.fallbackName || '컴포넌트'} 렌더링 중 오류가 발생했습니다.
          </h3>
          <p className="mt-1 max-w-xs break-words text-[11px] leading-tight text-slate-500">
            {this.state.error?.message}
          </p>
          <button
            onClick={this.handleReset}
            className="mt-2 flex items-center gap-1.5 rounded-sm bg-slate-100 px-2 py-1 text-[11px] font-bold text-red-700 shadow-sm transition-colors hover:bg-slate-200 focus:ring-2 focus:ring-red-600"
          >
            <RefreshCw size={12} />
            다시 시도
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
