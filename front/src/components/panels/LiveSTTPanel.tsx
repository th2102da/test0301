// src/components/panels/LiveSTTPanel.tsx
import React, { useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, ShieldCheck, Loader2 } from 'lucide-react';
import { useSTTStore } from '../../store/useSTTStore';
import { usePatientStore } from '../../store/usePatientStore';
import { useUIStore } from '../../store/useUIStore'; // [추가됨] UI 스토어 임포트
import type { TranscriptLine } from '../../types/domain';

export const LiveSTTPanel = () => {
  const { isRecording, toggleRecording, transcripts, addOrUpdateTranscript } = useSTTStore();
  const { selectedPatientId } = usePatientStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 새로운 메시지가 추가될 때마다 맨 아래로 자동 스크롤
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts]);

  // [시뮬레이션 로직]: 녹음 켜짐 상태일 때 가상의 웹소켓 STT 데이터를 밀어넣습니다.
  useEffect(() => {
    if (!isRecording || !selectedPatientId) return;

    const mockStream = [
      { id: 't1', speaker: 'doctor', text: '김*수 님, 어제부터 어디가 불편하셨나요?', status: 'final', delay: 1000 },
      { id: 't2', speaker: 'patient', text: '어제 밤부터 갑자기...', status: 'interim', delay: 3000 },
      { id: 't2', speaker: 'patient', text: '어제 밤부터 갑자기 명치 쪽이 아프고 숨쉬기가 답답해요.', status: 'final', delay: 4500 },
      { id: 't3', speaker: 'doctor', text: '네, 혈압이 조금 높으시네요. [PHI_MASK] 증상 있으시고...', status: 'final', delay: 7000 },
    ] as const;

    const timeouts = mockStream.map((item) =>
      setTimeout(() => {
        addOrUpdateTranscript({
          ...item,
          timestamp: new Date().toISOString(),
          confidence: 0.98,
          sourceDeviceId: 'MIC-01',
          isPhiMasked: item.text.includes('[PHI_MASK]'),
        } as TranscriptLine);
      }, item.delay)
    );

    return () => timeouts.forEach(clearTimeout);
  }, [isRecording, selectedPatientId, addOrUpdateTranscript]);

  // 환자가 선택되지 않은 상태 블로킹
  if (!selectedPatientId) {
    return (
      <section className="col-span-12 xl:col-span-3 2xl:col-span-4 flex h-[400px] flex-col rounded bg-slate-100 opacity-60"></section>
    );
  }

  return (
    // Col 3 영역: STT 뷰와 SOAP 에디터가 상하로 나뉘어 배치될 컨테이너의 상단부
    <section className="col-span-12 flex h-full min-h-[400px] flex-col overflow-hidden rounded bg-slate-100 xl:col-span-3 2xl:col-span-4">
      
      {/* 1. Header & Controls */}
      <header className="flex items-center justify-between rounded-sm bg-white p-2.5 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={toggleRecording}
            aria-label={isRecording ? '녹음 중지' : '진료 시작 (녹음 켜기)'}
            className={`flex h-8 w-8 items-center justify-center rounded-sm shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 ${
              isRecording 
                ? 'bg-alert-critical text-white hover:bg-red-600 focus:ring-alert-critical' 
                : 'bg-blue-50 text-blue-600 hover:bg-blue-100 focus:ring-blue-500'
            }`}
          >
            {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
          
          <div>
            <h2 className="flex items-center gap-1.5 text-xs font-bold leading-tight text-slate-800">
              AI 실시간 STT 
              {isRecording && <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span></span>}
            </h2>
            <p className="flex items-center gap-1 text-[10px] font-medium leading-tight text-slate-500">
              <ShieldCheck size={12} className="text-blue-500" /> PHI 자동 비식별화 동작 중
            </p>
          </div>
        </div>
      </header>

      {/* 2. Chat View (스크롤 영역, aria-live로 새 메시지 알림) */}
      <div 
        className="mt-2 flex-1 overflow-y-auto rounded-sm bg-white p-2.5 shadow-sm scrollbar-thin scrollbar-thumb-slate-200"
        aria-live="polite"
        role="log"
      >
        {!isRecording && transcripts.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-slate-400">
            <Volume2 size={32} className="mb-2 opacity-30" />
            <p className="text-xs leading-tight">마이크를 켜면 대화가 기록됩니다.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {transcripts.map((line) => (
              <ChatBubble key={line.id} line={line} />
            ))}
            <div ref={messagesEndRef} /> {/* 자동 스크롤 앵커 */}
          </div>
        )}
      </div>
    </section>
  );
};

// --- Sub Component: 개별 말풍선 UI ---
const ChatBubble = ({ line }: { line: TranscriptLine }) => {
  // UI 스토어에서 현재 하이라이트된 ID 목록을 가져옵니다.
  const { highlightedTranscriptIds } = useUIStore();
  
  const isDoctor = line.speaker === 'doctor';
  const isInterim = line.status === 'interim';
  
  // 이 말풍선이 하이라이트 대상인지 판별
  const isHighlighted = highlightedTranscriptIds.includes(line.id);

  return (
    <div 
      // 스크린리더 사용자를 위한 상태 텍스트 (숨김 처리)
      aria-current={isHighlighted ? 'true' : 'false'}
      className={`flex w-full ${isDoctor ? 'justify-end' : 'justify-start'} ${isHighlighted ? 'z-10' : 'z-0'}`}
    >
      <div className={`max-w-[90%] flex flex-col gap-0.5 ${isDoctor ? 'items-end' : 'items-start'}`}>
        
        <span className={`px-0.5 text-[10px] font-bold ${
          isHighlighted ? 'text-blue-600' : 'text-slate-400'
        }`}>
          {isDoctor ? 'Dr.' : 'Pt.'}
        </span>

        <div className={`relative rounded-sm px-2.5 py-1.5 text-xs transition-all duration-150 ${
          isDoctor 
            ? 'bg-blue-50 text-slate-800'
            : 'bg-white shadow-sm text-slate-700'
        } ${isInterim ? 'opacity-60 italic' : 'opacity-100'} ${
          isHighlighted ? 'border-l-4 border-l-blue-600 bg-blue-100/50' : ''
        }`}>
          
          {isInterim && (
            <Loader2 size={10} className="absolute -left-4 top-2 animate-spin text-slate-400" />
          )}

          <p className="whitespace-pre-wrap leading-tight">
            {line.isPhiMasked ? (
              line.text.split('[PHI_MASK]').flatMap((part, i, arr) => 
                i < arr.length - 1 ? [part, <span key={i} className="mx-0.5 inline-block rounded-[2px] bg-slate-800 px-1 py-0 text-[9px] text-white align-baseline">***</span>] : [part]
              )
            ) : (
              line.text
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
