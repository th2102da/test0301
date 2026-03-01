// src/App.tsx (최종 완성본)
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';

// Layout & Utility
import { AppShell } from './components/layout/AppShell';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { GlobalHotkeys } from './components/layout/GlobalHotkeys';

// Panels
import { PatientQueuePanel } from './components/panels/PatientQueuePanel';
import { PatientContextPanel } from './components/panels/PatientContextPanel';
import { LiveSTTPanel } from './components/panels/LiveSTTPanel';
import { SmartSOAPEditor } from './components/panels/SmartSOAPEditor';
import { OrderCenterPanel } from './components/panels/OrderCenterPanel';
import { EMRExportActionPanel } from './components/panels/EMRExportActionPanel';

// QueryClient 설정
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1, staleTime: 1000 * 60 * 5 },
  },
});

export const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      {/* 1. 인증/권한 전역 컨텍스트 */}
      <AuthProvider>
        {/* 2. 전역 단축키 이벤트 리스너 */}
        <GlobalHotkeys />
        
        {/* 3. 100dvh 기반 반응형 App Shell */}
        <AppShell>
          
          {/* Col 1: 환자 대기열 */}
          <ErrorBoundary fallbackName="환자 대기열">
            <PatientQueuePanel />
          </ErrorBoundary>

          {/* Col 2: 환자 컨텍스트 및 CDSS */}
          <ErrorBoundary fallbackName="환자 상세 정보">
            <PatientContextPanel />
          </ErrorBoundary>

          {/* Col 3: AI 워크스페이스 (STT + SOAP) */}
          <div className="col-span-12 h-full flex flex-col gap-2 xl:col-span-4 2xl:col-span-4">
            <ErrorBoundary fallbackName="STT 스트리밍">
              <LiveSTTPanel />
            </ErrorBoundary>
            
            <ErrorBoundary fallbackName="SOAP 에디터">
              <SmartSOAPEditor />
            </ErrorBoundary>
          </div>

          {/* Col 4: 오더 센터 및 액션 */}
          <div className="col-span-12 h-full flex-1 overflow-hidden flex flex-col gap-2 xl:col-span-3 2xl:col-span-3">
            <div className="flex-1 overflow-hidden">
              <ErrorBoundary fallbackName="오더 센터">
                <OrderCenterPanel />
              </ErrorBoundary>
            </div>
            
            <div className="shrink-0">
              <ErrorBoundary fallbackName="EMR 전송 모듈">
                <EMRExportActionPanel />
              </ErrorBoundary>
            </div>
          </div>

        </AppShell>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
