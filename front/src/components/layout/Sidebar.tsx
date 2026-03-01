// src/components/layout/Sidebar.tsx
import React from 'react';
import { Activity, Users, Settings, FileText } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const Sidebar = () => {
  const { user } = useAuth();

  return (
    <nav className="z-50 flex h-full w-16 flex-col items-center justify-between bg-slate-100 py-2.5">
      {/* Top Menu */}
      <div className="flex flex-col gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-blue-500 text-white shadow-sm">
          <Activity size={20} strokeWidth={2.5} />
        </div>
        
        <div className="mt-2 flex flex-col gap-2">
          <button className="rounded-sm bg-blue-50 p-1.5 text-blue-700 shadow-sm transition-colors" aria-label="진료 워크스페이스">
            <Users size={18} />
          </button>
          <button className="rounded-sm bg-white p-1.5 text-slate-400 shadow-sm transition-colors hover:text-blue-700 hover:bg-blue-50" aria-label="차트 검토">
            <FileText size={18} />
          </button>
        </div>
      </div>

      {/* Bottom Menu & Profile */}
      <div className="flex flex-col items-center gap-2">
        <button className="rounded-sm bg-white p-1.5 text-slate-400 shadow-sm transition-colors hover:text-blue-700 hover:bg-blue-50" aria-label="설정">
          <Settings size={18} />
        </button>
        
        {/* User Avatar (마스킹 처리된 이름의 첫 글자) */}
        <div className="relative group cursor-pointer">
          <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-white text-xs font-semibold text-slate-700 shadow-sm">
            {user?.name.charAt(0)}
          </div>
          {/* 하드코딩된 Tooltip 대신, Radix UI Tooltip 권장 */}
          <div className="absolute left-12 top-1/2 -translate-y-1/2 hidden w-max rounded bg-slate-800 px-2 py-1 text-xs text-white group-hover:block">
            {user?.name} ({user?.role})
          </div>
        </div>
      </div>
    </nav>
  );
};
