// src/mocks/handlers.ts
import { http, HttpResponse, delay } from 'msw';
import type { UserSession, PatientQueueItem, PatientContext } from '../types/domain';

export const handlers = [
  // 1. 사용자 세션 정보 
  http.get('/api/auth/me', async () => {
    await delay(300); // 네트워크 지연 시뮬레이션
    return HttpResponse.json<UserSession>({
      userId: 'USR-7732',
      name: 'Dr. 이[MASK]',
      role: 'doctor',
      departmentId: 'DPT-IM', // 내과
      permissions: ['chart:read', 'chart:write', 'order:sign'],
    });
  }),

  // 2. 당일 환자 대기열 조회
  http.get('/api/patients/queue', async () => {
    await delay(500);
    return HttpResponse.json<PatientQueueItem[]>([
      {
        id: 'PT-10029',
        displayId: 'PT-***29',
        name: '김*수',
        appointmentTime: '14:00',
        status: 'in_progress',
        tags: ['초진', '호흡기'],
      },
      {
        id: 'PT-10030',
        displayId: 'PT-***30',
        name: '박*진',
        appointmentTime: '14:15',
        status: 'waiting',
        tags: ['재진', '만성질환'],
      }
    ]);
  }),

  // 3. 차트 서명 및 제출 (Audit 추적 포함)
  http.post('/api/charts/:patientId/sign', async ({ request, params }) => {
    await request.json();
    await delay(800);
    
    // 실제 운영에서는 여기서 서명 유효성을 검증합니다.
    return HttpResponse.json({
      success: true,
      message: '전자서명 및 EMR 전송이 완료되었습니다.',
      signedAt: new Date().toISOString(),
      patientId: params.patientId,
      auditRef: 'AUD-99823-A', // 감사 로그 참조 ID
    }, { status: 201 });
  }),

  // src/mocks/handlers.ts 에 다음 코드를 추가합니다.
http.get('/api/patients/:id/context', async ({ params }) => {
  await delay(400);
  
  // 가상의 환자 상세 데이터 (실제로는 params.id로 DB 조회)
  return HttpResponse.json<PatientContext>({
    id: params.id as string,
    displayId: 'PT-***29',
    name: '김*수',
    appointmentTime: '14:00',
    status: 'in_progress',
    tags: ['초진', '호흡기'],
    vitals: [
      { date: '2026-03-01', sys: 140, dia: 90, hr: 82, temp: 37.1 },
      { date: '2026-02-15', sys: 135, dia: 85, hr: 78, temp: 36.8 }
    ],
    alerts: [
      {
        id: 'ALT-001',
        severity: 'critical',
        category: 'allergy',
        message: 'Penicillin (페니실린) 아나필락시스 이력 주의',
        evidenceRef: 'EMR-HX-2023',
      },
      {
        id: 'ALT-002',
        severity: 'warning',
        category: 'disease_contraindication',
        message: '고혈압 (혈압 상승 추세, 140/90)',
        evidenceRef: 'EMR-VT-TODAY',
      }
    ],
    history: [
      '2018년 본태성 고혈압 진단 (약물 복용 중)',
      '2024년 우측 슬관절 관절경 수술'
    ]
  });
}),
];
