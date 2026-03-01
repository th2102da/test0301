// src/store/useSTTStore.ts
import { create } from 'zustand';
import type { TranscriptLine } from '../types/domain';

interface STTStore {
  isRecording: boolean;
  transcripts: TranscriptLine[];
  toggleRecording: () => void;
  // 웹소켓에서 데이터가 들어올 때 호출할 액션
  addOrUpdateTranscript: (line: TranscriptLine) => void;
  clearTranscripts: () => void;
}

export const useSTTStore = create<STTStore>((set) => ({
  isRecording: false,
  transcripts: [],
  toggleRecording: () => set((state) => ({ isRecording: !state.isRecording })),
  
  addOrUpdateTranscript: (newLine) => 
    set((state) => {
      // 이미 존재하는 라인(interim 상태)이면 덮어쓰기 (final로 업데이트)
      const existingIndex = state.transcripts.findIndex(t => t.id === newLine.id);
      if (existingIndex >= 0) {
        const updated = [...state.transcripts];
        updated[existingIndex] = newLine;
        return { transcripts: updated };
      }
      // 새로운 라인이면 배열 끝에 추가
      return { transcripts: [...state.transcripts, newLine] };
    }),
    
  clearTranscripts: () => set({ transcripts: [] }),
}));