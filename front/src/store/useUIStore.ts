// src/store/useUIStore.ts
import { create } from 'zustand';

interface UIStore {
  // 현재 하이라이트 되어야 할 STT 원문(TranscriptLine)의 ID 배열
  highlightedTranscriptIds: string[];
  setHighlightedTranscripts: (ids: string[]) => void;
  clearHighlights: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  highlightedTranscriptIds: [],
  setHighlightedTranscripts: (ids) => set({ highlightedTranscriptIds: ids }),
  clearHighlights: () => set({ highlightedTranscriptIds: [] }),
}));