// src/components/layout/GlobalHotkeys.tsx
import { useEffect } from 'react';
import { useSTTStore } from '../../store/useSTTStore';
import { usePatientStore } from '../../store/usePatientStore';

export const GlobalHotkeys = () => {
  const { toggleRecording } = useSTTStore();
  const { clearSelection } = usePatientStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 입력창(input, textarea)에서 타이핑 중일 때는 단축키 무시
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      
      if (isInput && e.key !== 'Escape') return;

      // 1. [Ctrl + Shift + R]: STT 마이크 녹음 토글
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === 'KeyR') {
        e.preventDefault();
        toggleRecording();
        console.log('[Hotkey] STT 녹음 토글');
      }

      // 2. [Escape]: 현재 선택된 환자 차트 닫기 (초기 화면으로 돌아가기)
      if (e.key === 'Escape') {
        e.preventDefault();
        clearSelection();
        console.log('[Hotkey] 환자 선택 취소');
      }

      // (참고: Ctrl + Enter로 서명하는 로직은 EMRExportActionPanel 내부에 선언하는 것이 좋습니다.)
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleRecording, clearSelection]);

  return null; // 시각적 요소 없음
};