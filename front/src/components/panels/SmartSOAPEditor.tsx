// src/components/panels/SmartSOAPEditor.tsx
import React, { useEffect } from 'react';
import { Sparkles, History, UserPen } from 'lucide-react';
import { useSOAPStore } from '../../store/useSOAPStore';
import { useUIStore } from '../../store/useUIStore';
import { useAuth } from '../../contexts/AuthContext';
import { usePatientStore } from '../../store/usePatientStore';
import type { SOAPBlock } from '../../types/domain';

const SOAP_LABELS = {
  S: 'Subjective (주관적 증상)',
  O: 'Objective (객관적 소견)',
  A: 'Assessment (평가 및 진단)',
  P: 'Plan (처방 및 계획)',
};

export const SmartSOAPEditor = () => {
  const { blocks, updateBlockContent, injectAIAutoFill } = useSOAPStore();
  const { setHighlightedTranscripts, clearHighlights } = useUIStore();
  const { user } = useAuth();
  const { selectedPatientId } = usePatientStore();

  // [시뮬레이션]: 환자가 선택되면 AI가 차트를 자동 요약해서 채워준다고 가정
  useEffect(() => {
    if (selectedPatientId) {
      injectAIAutoFill({
        S: { type: 'S', content: '어제 야간부터 시작된 명치 통증 및 호흡 곤란 호소.', version: 1, updatedBy: 'System (AI)', approvedAt: null, status: 'draft', provenance: ['t2'] },
        O: { type: 'O', content: 'BP 140/90. [PHI_MASK] 증상 관찰됨.', version: 1, updatedBy: 'System (AI)', approvedAt: null, status: 'draft', provenance: ['t3'] },
        A: { type: 'A', content: 'R/O Angina Pectoris (협심증 의심)', version: 1, updatedBy: 'System (AI)', approvedAt: null, status: 'draft', provenance: [] },
        P: { type: 'P', content: '1. EKG 및 Cardiac marker 검사 \n2. 필요시 NTG 처방', version: 1, updatedBy: 'System (AI)', approvedAt: null, status: 'draft', provenance: [] },
      });
    }
  }, [selectedPatientId, injectAIAutoFill]);

  if (!selectedPatientId) return null;

  return (
    <section className="flex flex-1 flex-col overflow-hidden rounded bg-slate-100">
      <header className="flex items-center justify-between rounded-sm bg-white p-2.5 shadow-sm">
        <h2 className="flex items-center gap-1.5 text-xs font-bold leading-tight text-slate-800">
          <Sparkles size={14} className="text-blue-500" />
          AI 구조화 차트 (SOAP)
        </h2>
      </header>

      <div className="mt-2 flex-1 overflow-y-auto rounded-sm bg-white p-2.5 shadow-sm scrollbar-thin scrollbar-thumb-slate-200 space-y-2">
        {(Object.keys(SOAP_LABELS) as Array<keyof typeof SOAP_LABELS>).map((type) => (
          <SOAPField 
            key={type}
            block={blocks[type]}
            label={SOAP_LABELS[type]}
            onFocus={() => setHighlightedTranscripts(blocks[type].provenance)}
            onBlur={clearHighlights}
            onChange={(val) => updateBlockContent(type, val, user?.userId || 'Unknown')}
          />
        ))}
      </div>
    </section>
  );
};

// --- Sub Component: 개별 SOAP 폼 필드 ---
interface SOAPFieldProps {
  block: SOAPBlock;
  label: string;
  onFocus: () => void;
  onBlur: () => void;
  onChange: (val: string) => void;
}

const SOAPField = ({ block, label, onFocus, onBlur, onChange }: SOAPFieldProps) => {
  const isAI = block.updatedBy === 'System (AI)';
  
  return (
    <div className="group flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-bold leading-tight text-slate-700">{label}</label>
        
        {/* 감사(Audit) 메타데이터 표시 뱃지 */}
        <div className="flex items-center gap-2 opacity-60 transition-opacity group-focus-within:opacity-100">
          <span className="flex items-center gap-1 text-[10px] font-medium text-slate-500">
            <History size={10} /> v{block.version}
          </span>
          <span className={`flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-sm ${
            isAI ? 'bg-blue-50 text-blue-600' : 'bg-blue-100 text-blue-700'
          }`}>
            {isAI ? <Sparkles size={10} /> : <UserPen size={10} />}
            {isAI ? 'AI 초안' : `수정됨 (${block.updatedBy})`}
          </span>
        </div>
      </div>

      <textarea
        value={block.content}
        onFocus={onFocus}
        onBlur={onBlur}
        onChange={(e) => onChange(e.target.value)}
        rows={typeToRows(block.type)}
        className={`w-full resize-none rounded-sm p-2.5 text-xs leading-tight text-slate-800 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          isAI 
            ? 'bg-blue-50/20 focus:bg-white' // AI가 쓴 글은 약간의 푸른 배경
            : 'bg-blue-100/20 focus:bg-white'    // 사람이 수정한 글도 파란 톤으로 통일
        }`}
        placeholder="내용을 입력하세요..."
      />
    </div>
  );
};

// 각 폼의 높이(줄 수)를 다르게 설정
const typeToRows = (type: string) => {
  switch(type) {
    case 'S': return 2;
    case 'O': return 2;
    case 'A': return 1;
    case 'P': return 3;
    default: return 2;
  }
};
