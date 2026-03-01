// src/components/panels/EMRExportActionPanel.tsx
import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FileSignature, Send, Loader2, CheckCircle, ShieldCheck } from 'lucide-react';

import { useAuth } from '../../contexts/AuthContext';
import { usePatientStore } from '../../store/usePatientStore';
import { useSOAPStore } from '../../store/useSOAPStore';
import { useOrderStore } from '../../store/useOrderStore';
import { useSTTStore } from '../../store/useSTTStore';

// EMR 전송 트랜잭션 함수
const exportToEMR = async (payload: any) => {
  const res = await fetch(`/api/charts/${payload.patientId}/sign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('EMR 전송에 실패했습니다.');
  return res.json();
};

export const EMRExportActionPanel = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { selectedPatientId, clearSelection } = usePatientStore();
  const { blocks, updateBlockContent } = useSOAPStore(); // 실제 운영 시 차트 초기화 함수도 필요
  const { orders } = useOrderStore();
  const { clearTranscripts } = useSTTStore();

  const [isSuccess, setIsSuccess] = useState(false);

  // TanStack Query: 데이터 변경(Mutation) 관리
  const mutation = useMutation({
    mutationFn: exportToEMR,
    onSuccess: (data) => {
      setIsSuccess(true);
      
      // 1. 성공 시 환자 대기열(Query)을 무효화(Invalidate)하여 최신 상태(진료 완료)로 갱신
      queryClient.invalidateQueries({ queryKey: ['patientQueue'] });
      
      // 2. 1.5초 후 뷰 초기화 (다음 환자를 받을 준비)
      setTimeout(() => {
        setIsSuccess(false);
        clearSelection();
        clearTranscripts();
        // (실제 환경에서는 SOAP/Order 스토어도 함께 초기화합니다)
      }, 1500);
    },
  });

  if (!selectedPatientId) return null;

  // 선택된 처방/상병만 필터링
  const selectedOrders = orders.filter((o) => o.isSelected);
  const isPending = mutation.isPending;

  // 전자 서명 실행 핸들러
  const handleSignAndExport = () => {
    // Audit(감사) 메타데이터가 포함된 무결성 페이로드 생성
    const payload = {
      patientId: selectedPatientId,
      soapChart: blocks,
      prescriptions: selectedOrders,
      auditMetadata: {
        signedBy: user?.userId,
        signedRole: user?.role,
        timestamp: new Date().toISOString(),
        actionType: 'SIGN_AND_EXPORT',
        deviceId: 'DEVICE-OPD-03', // 하드코딩된 예시 (실제로는 환경 변수나 기기 등록 정보)
      },
    };

    mutation.mutate(payload);
  };

  return (
    <div className="mt-auto flex flex-col gap-2 rounded bg-slate-100">
      
      {/* 서명 요약 정보 */}
      <div className="flex items-center justify-between rounded-sm bg-white px-2 py-2 shadow-sm">
        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-slate-500">전송 대기 항목</span>
          <span className="flex items-center gap-1.5 text-xs font-extrabold leading-tight text-slate-800">
            차트 1건, 처방 {selectedOrders.length}건
          </span>
        </div>
        <div className="flex flex-col items-end gap-1 text-right">
          <span className="text-[11px] font-bold text-slate-500">전자 서명자</span>
          <span className="flex items-center gap-1.5 text-xs font-extrabold leading-tight text-blue-700">
            <ShieldCheck size={14} className="text-blue-500" />
            {user?.name}
          </span>
        </div>
      </div>

      {/* 에러 메시지 표시 영역 */}
      {mutation.isError && (
        <div className="rounded-sm bg-white p-2 text-center text-xs font-semibold text-red-700 shadow-sm border-l-4 border-l-red-600">
          전송 실패: 시스템 관리자에게 문의하세요.
        </div>
      )}

      {/* 메인 액션 버튼 */}
      <button
        onClick={handleSignAndExport}
        disabled={isPending || isSuccess}
        className={`group relative flex w-full items-center justify-center gap-2 rounded-sm px-3 py-2.5 text-xs font-bold text-white shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 ${
          isSuccess
            ? 'bg-blue-700 hover:bg-blue-800 focus:ring-blue-700'
            : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
        } disabled:cursor-not-allowed disabled:opacity-80`}
      >
        {isPending ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            EMR 전송 및 암호화 중...
          </>
        ) : isSuccess ? (
          <>
            <CheckCircle size={18} className="animate-bounce" />
            전송 완료 (진료 종료)
          </>
        ) : (
          <>
            <FileSignature size={18} />
            차트 서명 및 EMR 전송
            <Send size={14} className="absolute right-4 opacity-50 transition-transform group-hover:translate-x-1 group-hover:opacity-100" />
          </>
        )}
      </button>

      <p className="rounded-sm bg-white px-2 py-1 text-center text-[10px] font-medium text-slate-400 shadow-sm">
        서명 후에는 차트가 잠금(Read-only) 처리되며 EMR 본 서버로 이관됩니다.
      </p>
    </div>
  );
};
