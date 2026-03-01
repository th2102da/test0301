// src/store/useSOAPStore.ts
import { create } from 'zustand';
import type { SOAPBlock } from '../types/domain';

interface SOAPStore {
  blocks: Record<string, SOAPBlock>; // 'S', 'O', 'A', 'P' 키를 가진 객체
  updateBlockContent: (type: 'S' | 'O' | 'A' | 'P', newContent: string, editorId: string) => void;
  // AI가 STT를 기반으로 요약본을 주입할 때 사용하는 액션 (시뮬레이션용)
  injectAIAutoFill: (blocks: Record<string, SOAPBlock>) => void;
}

const initialBlocks: Record<string, SOAPBlock> = {
  S: { type: 'S', content: '', version: 1, updatedBy: null, approvedAt: null, status: 'draft', provenance: [] },
  O: { type: 'O', content: '', version: 1, updatedBy: null, approvedAt: null, status: 'draft', provenance: [] },
  A: { type: 'A', content: '', version: 1, updatedBy: null, approvedAt: null, status: 'draft', provenance: [] },
  P: { type: 'P', content: '', version: 1, updatedBy: null, approvedAt: null, status: 'draft', provenance: [] },
};

export const useSOAPStore = create<SOAPStore>((set) => ({
  blocks: initialBlocks,
  
  // 사용자가 타이핑하여 차트를 수정할 때 (버전 증가 및 편집자 기록)
  updateBlockContent: (type, newContent, editorId) => 
    set((state) => {
      const currentBlock = state.blocks[type];
      // 내용이 실제로 변경되었을 때만 버전 업
      if (currentBlock.content === newContent) return state;
      
      return {
        blocks: {
          ...state.blocks,
          [type]: {
            ...currentBlock,
            content: newContent,
            version: currentBlock.version + 1,
            updatedBy: editorId,
            status: 'amended', // '수정됨' 상태로 변경
          }
        }
      };
    }),

  injectAIAutoFill: (aiBlocks) => set({ blocks: aiBlocks }),
}));