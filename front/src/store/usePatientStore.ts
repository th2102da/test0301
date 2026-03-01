// src/store/usePatientStore.ts
import { create } from 'zustand';

interface PatientStore {
  selectedPatientId: string | null;
  setSelectedPatientId: (id: string) => void;
  clearSelection: () => void;
}

export const usePatientStore = create<PatientStore>((set) => ({
  selectedPatientId: null, // 초기 상태는 아무도 선택되지 않음
  setSelectedPatientId: (id) => set({ selectedPatientId: id }),
  clearSelection: () => set({ selectedPatientId: null }),
}));
