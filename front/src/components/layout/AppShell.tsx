// src/components/layout/AppShell.tsx
import React, { ReactNode } from 'react';
import { Sidebar } from './Sidebar';

interface AppShellProps {
  children: ReactNode;
}

export const AppShell = ({ children }: AppShellProps) => {
  return (
    // h-screen은 tailwind.config에서 100dvh로 매핑되어 있음 (Turn 1 참고)
    <div className="flex h-screen w-full overflow-hidden bg-slate-100 font-sans text-slate-900 selection:bg-medical-100 selection:text-medical-900">
      <Sidebar />
      
      {/* Main Workspace 
        반응형 패널을 담을 12-Column Grid의 부모 컨테이너. 
        해상도에 따라 padding과 gap을 유동적으로 조정합니다.
      */}
      <main className="flex-1 overflow-hidden p-2.5 lg:p-3">
        <div className="grid h-full grid-cols-12 gap-2">
          {children}
        </div>
      </main>
    </div>
  );
};
