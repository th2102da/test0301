// src/contexts/AuthContext.tsx
import React, { createContext, useContext, ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { UserSession } from '../types/domain';

interface AuthContextType {
  user: UserSession | null;
  isAuthenticated: boolean;
  hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 가상의 API 호출 함수 (실제로는 axios 인스턴스 등 사용)
const fetchSession = async (): Promise<UserSession> => {
  const res = await fetch('/api/auth/me');
  if (!res.ok) throw new Error('Network response was not ok');
  return res.json();
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // TanStack Query를 이용한 세션 패칭 (staleTime을 Infinity로 주어 불필요한 재호출 방지)
  const { data: user, isLoading, isError } = useQuery({
    queryKey: ['session'],
    queryFn: fetchSession,
    staleTime: Infinity, 
  });

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-surface-subdued text-slate-500">
        <span className="animate-pulse">안전한 연결을 설정하는 중입니다...</span>
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-surface-subdued text-alert-critical">
        세션이 만료되었거나 접근 권한이 없습니다. 다시 로그인해주세요.
      </div>
    );
  }

  const hasPermission = (permission: string) => {
    return user.permissions.includes(permission);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: true, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
};

// 컴포넌트에서 쉽게 권한을 확인할 수 있는 Custom Hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};