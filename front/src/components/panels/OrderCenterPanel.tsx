// src/components/panels/OrderCenterPanel.tsx
import React, { useEffect } from 'react';
import { Stethoscope, Pill, Info, CheckCircle2, Circle } from 'lucide-react';
import { useOrderStore } from '../../store/useOrderStore';
import { usePatientStore } from '../../store/usePatientStore';
import type { RecommendedOrder } from '../../types/domain';

export const OrderCenterPanel = () => {
  const { selectedPatientId } = usePatientStore();
  const { orders, setOrders, toggleOrderSelection } = useOrderStore();

  // [시뮬레이션]: 차트 내용(Assessment, Plan)을 분석해 AI가 코드를 추천했다고 가정
  useEffect(() => {
    if (selectedPatientId) {
      setOrders([
        { id: 'dx1', code: 'I20.9', name: '상세불명의 협심증 (Angina pectoris)', category: 'Diagnosis', confidenceScore: 0.95, evidence: '차트 Assessment: "R/O Angina Pectoris"와 직접 일치함.', isSelected: true },
        { id: 'dx2', code: 'I10.9', name: '본태성 고혈압', category: 'Diagnosis', confidenceScore: 0.82, evidence: 'Vitals (BP 140/90) 및 과거 병력 기반 추천.', isSelected: false },
        { id: 'rx1', code: '643300000', name: '니트로글리세린설하정 0.6mg', category: 'Medication', confidenceScore: 0.98, evidence: '차트 Plan: "NTG 처방" 및 진단명(협심증) 기반.', isSelected: true },
        { id: 'rx2', code: '643100000', name: '아스피린장용정 100mg', category: 'Medication', confidenceScore: 0.65, evidence: '협심증 의심 환자에게 주로 동반 처방되는 약물이나, 차트에 명시되지 않음.', isSelected: false },
      ]);
    }
  }, [selectedPatientId, setOrders]);

  if (!selectedPatientId) return null;

  const diagnoses = orders.filter(o => o.category === 'Diagnosis');
  const medications = orders.filter(o => o.category === 'Medication');

  return (
    // Col 4 영역
    <aside className="col-span-12 flex h-full flex-col overflow-hidden rounded bg-slate-100 xl:col-span-3 2xl:col-span-3">
      <header className="flex items-center justify-between rounded-sm bg-white p-2.5 shadow-sm">
        <h2 className="text-xs font-bold leading-tight text-slate-800">
          AI 추천 처방 및 상병 (RAG)
        </h2>
      </header>

      <div className="mt-2 flex-1 overflow-y-auto rounded-sm bg-white p-2.5 shadow-sm scrollbar-thin scrollbar-thumb-slate-200 space-y-3">
        
        {/* 상병(Diagnosis) 섹션 */}
        <section>
          <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-bold leading-tight text-slate-700">
            <Stethoscope size={14} className="text-blue-500" /> KCD 진단 코드
          </h3>
          <div className="flex flex-col gap-2">
            {diagnoses.map(order => (
              <OrderCard key={order.id} order={order} onToggle={() => toggleOrderSelection(order.id)} />
            ))}
          </div>
        </section>

        {/* 처방(Medication) 섹션 */}
        <section>
          <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-bold leading-tight text-slate-700">
            <Pill size={14} className="text-blue-500" /> 처방 약품
          </h3>
          <div className="flex flex-col gap-2">
            {medications.map(order => (
              <OrderCard key={order.id} order={order} onToggle={() => toggleOrderSelection(order.id)} />
            ))}
          </div>
        </section>

      </div>
    </aside>
  );
};

// --- Sub Component: 개별 오더 항목 (Chip/Card UI) ---
const OrderCard = ({ order, onToggle }: { order: RecommendedOrder, onToggle: () => void }) => {
  const isHighConfidence = order.confidenceScore >= 0.9;
  
  // 신뢰도에 따른 색상 토큰
  const confColor = isHighConfidence ? 'bg-blue-700' : 'bg-blue-500';

  return (
    <button
      onClick={onToggle}
      className={`group relative flex w-full flex-col gap-1 rounded-sm border-l-4 p-2 text-left transition-none outline-none ${
        order.isSelected ? 'border-l-blue-600 bg-blue-50 shadow-sm' : 'border-l-transparent bg-slate-50 hover:bg-slate-100'
      }`}
      aria-pressed={order.isSelected}
    >
      <div className="flex w-full items-start justify-between gap-2">
        {/* 선택 체크박스 아이콘 */}
        <div className="mt-0.5 shrink-0">
          {order.isSelected ? (
            <CheckCircle2 size={14} className="text-blue-600" />
          ) : (
            <Circle size={14} className="text-slate-300" />
          )}
        </div>

        {/* 코드 및 명칭 */}
        <div className="min-w-0 flex-1">
          <div className="mb-0.5 flex items-center gap-1.5">
            <span className="font-mono text-[10px] font-bold text-slate-500">
              {order.code}
            </span>
            {/* 신뢰도 뱃지 */}
            <span className="flex items-center gap-1 text-[9px] font-bold text-slate-600">
              <span className={`h-1.5 w-1.5 rounded-full ${confColor}`} />
              {(order.confidenceScore * 100).toFixed(0)}%
            </span>
          </div>
          <p className={`truncate text-xs ${order.isSelected ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
            {order.name}
          </p>
        </div>
      </div>

      {order.isSelected && (
        <div className="mt-1 ml-5 flex items-start gap-1 text-[10px] leading-tight text-slate-500">
          <Info size={10} className="mt-0.5 shrink-0" />
          <span>{order.evidence}</span>
        </div>
      )}
    </button>
  );
};
