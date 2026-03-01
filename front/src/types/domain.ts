// src/types/domain.ts

export type Role = 'doctor' | 'nurse' | 'admin';
export type Severity = 'critical' | 'warning' | 'info';
export type Status = 'interim' | 'final';
export type ChartStatus = 'draft' | 'signed' | 'amended';

export interface UserSession {
  userId: string;
  name: string;
  role: Role;
  departmentId: string;
  permissions: string[];
}

export interface VitalSign {
  date: string;
  sys: number; // 수축기 혈압
  dia: number; // 이완기 혈압
  hr: number;  // 심박수
  temp: number;// 체온
}

export interface CDSSAlert {
  id: string;
  severity: Severity;
  category: 'allergy' | 'ddi' | 'disease_contraindication';
  message: string;
  evidenceRef: string;
}

export interface PatientQueueItem {
  id: string;
  displayId: string;
  name: string; // 마스킹된 이름
  appointmentTime: string;
  status: 'waiting' | 'in_progress' | 'completed';
  tags: string[];
}

export interface PatientContext extends PatientQueueItem {
  vitals: VitalSign[];
  alerts: CDSSAlert[];
  history: string[]; // 과거 병력 요약
}

export interface TranscriptLine {
  id: string;
  speaker: 'doctor' | 'patient' | 'system';
  text: string;
  timestamp: string;
  status: Status;
  confidence: number;
  sourceDeviceId: string;
  isPhiMasked: boolean;
}

export interface SOAPBlock {
  type: 'S' | 'O' | 'A' | 'P';
  content: string;
  version: number;
  updatedBy: string | null;
  approvedAt: string | null;
  status: ChartStatus;
  provenance: string[]; // TranscriptLine IDs
}

export interface RecommendedOrder {
  id: string;
  code: string;
  name: string;
  category: 'Diagnosis' | 'Medication' | 'Lab';
  confidenceScore: number;
  evidence: string;
  isSelected: boolean;
}