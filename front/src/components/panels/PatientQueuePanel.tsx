// src/components/panels/PatientQueuePanel.tsx
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, UserCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { usePatientStore } from '../../store/usePatientStore';
import type { PatientQueueItem } from '../../types/domain';

// 가상 API 호출 함수 (Turn 1의 MSW 핸들러와 매핑)
const fetchPatientQueue = async (): Promise<PatientQueueItem[]> => {
  const res = await fetch('/api/patients/queue');
  if (!res.ok) throw new Error('환자 대기열을 불러오는데 실패했습니다.');
  return res.json();
};

export const PatientQueuePanel = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'waiting' | 'in_progress'>('all');
  
  const { selectedPatientId, setSelectedPatientId } = usePatientStore();

  const { data: queue = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['patientQueue'],
    queryFn: fetchPatientQueue,
    refetchInterval: 1000 * 60, // 1분마다 대기열 자동 갱신 (Polling)
  });

  // 클라이언트 사이드 필터링 (검색어 + 상태)
  const filteredQueue = queue.filter(patient => {
    const matchesSearch = patient.name.includes(searchQuery) || patient.displayId.includes(searchQuery);
    const matchesFilter = filter === 'all' || patient.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <aside className="col-span-12 flex h-full flex-col overflow-hidden rounded bg-slate-100 xl:col-span-3 2xl:col-span-2">
      {/* Header 영역 */}
      <div className="rounded-sm bg-white p-2.5 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs font-bold tracking-tight text-slate-800">외래 대기열</h2>
          <span className="flex h-5 w-5 items-center justify-center rounded-sm bg-blue-50 text-[11px] font-semibold text-blue-700">
            {queue.length}
          </span>
        </div>
        
        {/* Search Bar */}
        <div className="relative mb-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="이름 또는 병번 검색"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-sm bg-slate-100 py-1.5 pl-9 pr-2 text-xs leading-tight text-slate-700 transition-colors focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* Tab Filters */}
        <div className="flex rounded-sm bg-slate-100 p-1">
          {(['all', 'waiting', 'in_progress'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`flex-1 rounded-sm py-1 text-[11px] font-medium transition-all ${
                filter === status 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {status === 'all' ? '전체' : status === 'waiting' ? '대기' : '진료중'}
            </button>
          ))}
        </div>
      </div>

      {/* List 영역 (Scrollable) */}
      <div className="mt-2 flex-1 overflow-y-auto rounded-sm bg-white p-2 shadow-sm scrollbar-thin scrollbar-thumb-slate-200">
        {isLoading ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
            <Loader2 className="animate-spin" size={24} />
            <span className="text-xs leading-tight">목록을 불러오는 중...</span>
          </div>
        ) : isError ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 bg-white p-2 text-center shadow-sm border-l-4 border-l-red-600">
            <AlertCircle size={18} className="text-red-600" />
            <span className="text-xs font-semibold leading-tight text-red-700">대기열 연동 오류</span>
            <button onClick={() => refetch()} className="mt-1 text-[11px] underline hover:text-red-700">
              다시 시도
            </button>
          </div>
        ) : filteredQueue.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-slate-400">
            <UserCircle2 size={32} className="mb-2 opacity-50" />
            <span className="text-xs leading-tight">대기 중인 환자가 없습니다.</span>
          </div>
        ) : (
          <ul className="space-y-1">
            {filteredQueue.map((patient) => (
              <PatientCard
                key={patient.id}
                patient={patient}
                isSelected={selectedPatientId === patient.id}
                onClick={() => setSelectedPatientId(patient.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
};

// --- Sub Component: 개별 환자 카드 UI ---
interface PatientCardProps {
  patient: PatientQueueItem;
  isSelected: boolean;
  onClick: () => void;
}

const PatientCard = ({ patient, isSelected, onClick }: PatientCardProps) => {
  const isWaiting = patient.status === 'waiting';
  const isInProgress = patient.status === 'in_progress';

  return (
    <li>
      <button
        onClick={onClick}
        aria-selected={isSelected}
        className={`group relative flex w-full flex-col items-start gap-1 rounded-sm border-l-4 p-2 text-left transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
          isSelected 
            ? 'border-l-blue-600 bg-blue-50 text-blue-900 shadow-sm'
            : 'border-l-transparent bg-transparent hover:bg-slate-200/50'
        }`}
      >
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold leading-tight text-slate-900">{patient.name}</span>
            <span className="text-[11px] font-medium text-slate-400">{patient.displayId}</span>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">{patient.appointmentTime}</span>
        </div>

        <div className="flex w-full items-center justify-between mt-1">
          {/* Tags */}
          <div className="flex gap-1">
            {patient.tags.map(tag => (
              <span key={tag} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                {tag}
              </span>
            ))}
          </div>

          {/* Status Badge */}
          <div className={`flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[10px] font-bold ${
            isWaiting 
              ? 'bg-blue-50 text-blue-700' 
              : isInProgress
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-blue-100/70 text-blue-700'
          }`}>
            {isInProgress && (
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-600"></span>
              </span>
            )}
            {isWaiting ? '대기' : isInProgress ? '진료중' : '완료'}
          </div>
        </div>
      </button>
    </li>
  );
};
