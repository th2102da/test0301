// src/components/panels/PatientContextPanel.tsx
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, UserSquare2, ShieldAlert } from 'lucide-react';
import { usePatientStore } from '../../store/usePatientStore';
import type { PatientContext, CDSSAlert } from '../../types/domain';

const fetchPatientContext = async (id: string): Promise<PatientContext> => {
  const res = await fetch(`/api/patients/${id}/context`);
  if (!res.ok) throw new Error('환자 정보를 불러올 수 없습니다.');
  return res.json();
};

export const PatientContextPanel = () => {
  const { selectedPatientId } = usePatientStore();

  const { data: patient, isLoading, isError } = useQuery({
    // 선택된 환자 ID가 쿼리 키에 포함되어, ID가 바뀔 때마다 자동 재호출 및 캐싱됩니다.
    queryKey: ['patientContext', selectedPatientId],
    queryFn: () => fetchPatientContext(selectedPatientId!),
    enabled: !!selectedPatientId, // 환자가 선택되었을 때만 API 호출
    staleTime: 1000 * 60 * 5,
  });

  // 환자가 선택되지 않은 초기 상태 (Empty State)
  if (!selectedPatientId) {
    return (
      <aside className="col-span-12 xl:col-span-3 2xl:col-span-3 flex h-full rounded bg-slate-100">
        <div className="flex h-full w-full flex-col items-center justify-center rounded-sm bg-white text-slate-500 shadow-sm">
          <UserSquare2 size={28} className="mb-2 opacity-40" />
          <p className="text-xs font-semibold leading-tight">대기열에서 환자를 선택해주세요</p>
        </div>
      </aside>
    );
  }

  if (isLoading) return <LoadingState />;
  if (isError || !patient) return <ErrorState />;

  return (
    <aside className="col-span-12 xl:col-span-3 2xl:col-span-3 flex h-full flex-col gap-2 overflow-y-auto overflow-x-hidden rounded bg-slate-100 scrollbar-hide">
      {/* 1. 환자 요약 (고밀도) */}
      <section className="rounded-sm bg-white p-2.5 shadow-sm">
        <div className="flex items-end justify-between">
          <div>
            <div className="flex items-baseline gap-1.5">
              <h2 className="text-xs font-bold leading-none text-slate-900">{patient.name}</h2>
              <span className="text-[11px] font-semibold text-slate-600">54세 / M</span>
            </div>
            <p className="mt-1 text-[11px] leading-tight text-slate-500">{patient.displayId} | 건강보험</p>
          </div>
        </div>
      </section>

      {/* 2. CDSS 경고 배너 (좌측 앵커) */}
      {patient.alerts.length > 0 && (
        <section aria-live="assertive" role="alert" className="flex flex-col gap-1.5">
          {patient.alerts.map((alert) => (
            <CDSSAlertBanner key={alert.id} alert={alert} />
          ))}
        </section>
      )}

      {/* 3. 최근 활력징후 */}
      <section className="rounded-sm bg-white p-2.5 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800">최근 활력징후</h3>
          <span className="text-[10px] text-slate-400">{patient.vitals[0]?.date}</span>
        </div>
        {patient.vitals[0] && (
          <div className="grid grid-cols-3 gap-1">
            <VitalBox label="BP" value={`${patient.vitals[0].sys}/${patient.vitals[0].dia}`} trend="up" />
            <VitalBox label="HR" value={patient.vitals[0].hr} />
            <VitalBox label="Temp" value={patient.vitals[0].temp} />
          </div>
        )}
      </section>

      {/* 4. 과거 병력 */}
      <section className="flex-1 rounded-sm bg-white p-2.5 shadow-sm">
        <h3 className="mb-2 text-xs font-bold text-slate-800">과거 병력</h3>
        <ul className="space-y-1.5">
          {patient.history.map((hx, idx) => (
            <li key={idx} className="flex items-start text-[11px] leading-tight text-slate-700">
              <span className="mr-1.5 text-slate-400">-</span>
              {hx}
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
};

// --- Sub Components ---

const CDSSAlertBanner = ({ alert }: { alert: CDSSAlert }) => {
  const isCritical = alert.severity === 'critical';

  return (
    <div
      className={`relative flex items-start rounded-sm bg-white p-2 shadow-sm border-l-4 ${
        isCritical ? 'border-l-red-600' : 'border-l-amber-500'
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1">
          {isCritical ? <ShieldAlert size={12} className="text-red-600" /> : <AlertTriangle size={12} className="text-amber-600" />}
          <h4 className={`text-[11px] font-bold ${isCritical ? 'text-red-700' : 'text-amber-800'}`}>
            {alert.category === 'allergy' ? '알레르기 경고' : '임상 주의사항'}
          </h4>
        </div>
        <p className="mt-0.5 truncate text-[11px] leading-tight text-slate-800">{alert.message}</p>
        <p className="mt-1 text-[10px] leading-tight text-slate-400">Ref: {alert.evidenceRef}</p>
      </div>
    </div>
  );
};

const VitalBox = ({ label, value, trend }: { label: string; value: string | number; trend?: 'up' | 'down' }) => (
  <div className="flex flex-col items-start rounded-sm bg-slate-50 p-1.5">
    <span className="text-[10px] font-semibold text-slate-500">{label}</span>
    <span className={`text-xs font-bold leading-tight ${trend === 'up' ? 'text-blue-700' : 'text-slate-800'}`}>
      {value}
    </span>
  </div>
);

const LoadingState = () => (
  <aside className="col-span-12 xl:col-span-3 2xl:col-span-3 flex h-full rounded bg-slate-100">
    <div className="flex h-full w-full flex-col gap-2 rounded-sm bg-white p-2.5 shadow-sm">
      <div className="h-20 w-full animate-pulse rounded-sm bg-slate-100" />
      <div className="h-14 w-full animate-pulse rounded-sm bg-slate-100" />
      <div className="h-28 w-full animate-pulse rounded-sm bg-slate-100" />
    </div>
  </aside>
);

const ErrorState = () => (
  <aside className="col-span-12 xl:col-span-3 2xl:col-span-3 flex h-full rounded bg-slate-100">
    <div className="flex h-full w-full items-center justify-center rounded-sm bg-white px-2.5 text-[11px] font-semibold text-red-700 shadow-sm border-l-4 border-l-red-600">
      환자 정보를 불러오는데 실패했습니다.
    </div>
  </aside>
);
