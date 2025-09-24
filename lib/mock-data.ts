// GOMMS 플랫폼 목업 데이터

import type {
  Equipment,
  FailureRecord,
  OperationHistory,
  PreventiveMaintenance,
  Alert,
  PreventiveMaintenanceRecord,
} from "./types"

export const mockEquipments: Equipment[] = [
  {
    id: "eq-001",
    name: "A호기 펌프",
    type: "원심펌프",
    department: "생산1부",
    unit: "1호기",
    status: "normal",
    lastMaintenance: new Date("2025-08-15"),
    location: "1층 펌프실",
  },
  {
    id: "eq-002",
    name: "B호기 보일러",
    type: "증기보일러",
    department: "생산2부",
    unit: "2호기",
    status: "warning",
    lastMaintenance: new Date("2025-07-20"),
    location: "지하1층 보일러실",
  },
  {
    id: "eq-003",
    name: "C호기 컴프레서",
    type: "공기압축기",
    department: "생산1부",
    unit: "3호기",
    status: "error",
    lastMaintenance: new Date("2025-08-10"),
    location: "2층 압축기실",
  },
  {
    id: "eq-004",
    name: "D호기 냉각탑",
    type: "냉각탑",
    department: "생산3부",
    unit: "4호기",
    status: "normal",
    lastMaintenance: new Date("2025-08-21"),
    location: "3층 냉각탑실",
  },
  {
    id: "eq-005",
    name: "E호기 터빈",
    type: "터빈",
    department: "생산2부",
    unit: "5호기",
    status: "normal",
    lastMaintenance: new Date("2025-08-19"),
    location: "4층 터빈실",
  },
]

export const mockFailureRecords: FailureRecord[] = [
  {
    id: "fr-001",
    equipmentId: "eq-001",
    equipmentName: "A호기 펌프",
    date: new Date("2025-08-20"),
    workType: "긴급수리",
    description: "펌프 진동 이상",
    cause: "베어링 마모",
    solution: "베어링 교체",
    department: "생산1부",
    technician: "김정비",
    duration: 120,
    attachments: [],
    status: "completed",
  },
  {
    id: "fr-002",
    equipmentId: "eq-002",
    equipmentName: "B호기 보일러",
    date: new Date("2025-08-18"),
    workType: "정기점검",
    description: "압력 게이지 점검",
    cause: "정기점검",
    solution: "정상 확인",
    department: "생산2부",
    technician: "이기술",
    duration: 60,
    attachments: [],
    status: "completed",
  },
]

export const mockOperationHistory: OperationHistory[] = [
  {
    id: "oh-001",
    equipmentId: "eq-001",
    equipmentName: "A호기 펌프",
    timestamp: new Date("2025-08-22T09:00:00"),
    vibration: 2.5,
    pressure: 15.2,
    temperature: 45.8,
    differentialPressure: 1.2,
    status: "normal",
  },
  {
    id: "oh-002",
    equipmentId: "eq-001",
    equipmentName: "A호기 펌프",
    timestamp: new Date("2025-08-22T10:00:00"),
    vibration: 3.1,
    pressure: 15.8,
    temperature: 48.2,
    differentialPressure: 1.5,
    status: "warning",
  },
]

export const mockPreventiveMaintenance: PreventiveMaintenance[] = [
  {
    id: "pm-001",
    equipmentId: "eq-001",
    equipmentName: "A호기 펌프",
    year: 2025,
    plannedDate: new Date("2025-09-15"),
    workDescription: "정기 오버홀",
    technician: "김정비",
    department: "생산1부",
    attachments: [],
    status: "planned",
    cost: 500000,
  },
]

export const mockAlerts: Alert[] = [
  {
    id: "alert-001",
    type: "failure",
    title: "C호기 컴프레서 고장",
    message: "압력 이상으로 긴급 점검 필요",
    timestamp: new Date("2025-08-22T08:30:00"),
    priority: "high",
    isRead: false,
  },
  {
    id: "alert-002",
    type: "maintenance",
    title: "A호기 펌프 정비 완료",
    message: "베어링 교체 작업이 완료되었습니다",
    timestamp: new Date("2025-08-21T16:00:00"),
    priority: "medium",
    isRead: true,
  },
]

export const operationData = {
  temperature: [
    { time: "00:00", value: 45 },
    { time: "02:00", value: 48 },
    { time: "04:00", value: 52 },
    { time: "06:00", value: 58 },
    { time: "08:00", value: 75 },
    { time: "10:00", value: 85 }, // 기준값 초과
    { time: "12:00", value: 88 }, // 기준값 초과
    { time: "14:00", value: 82 }, // 기준값 초과
    { time: "16:00", value: 76 },
    { time: "18:00", value: 68 },
    { time: "20:00", value: 55 },
    { time: "22:00", value: 49 },
  ],
  pressure: [
    { time: "00:00", value: 12 },
    { time: "02:00", value: 13 },
    { time: "04:00", value: 14 },
    { time: "06:00", value: 15 },
    { time: "08:00", value: 16 }, // 기준값 초과
    { time: "10:00", value: 18 }, // 기준값 초과
    { time: "12:00", value: 17 }, // 기준값 초과
    { time: "14:00", value: 15 },
    { time: "16:00", value: 14 },
    { time: "18:00", value: 13 },
    { time: "20:00", value: 12 },
    { time: "22:00", value: 11 },
  ],
  vibration: [
    { time: "00:00", value: 2.5 },
    { time: "02:00", value: 3.1 },
    { time: "04:00", value: 4.2 },
    { time: "06:00", value: 6.8 },
    { time: "08:00", value: 9.5 },
    { time: "10:00", value: 12.3 }, // 기준값 초과
    { time: "12:00", value: 11.8 }, // 기준값 초과
    { time: "14:00", value: 8.9 },
    { time: "16:00", value: 6.2 },
    { time: "18:00", value: 4.5 },
    { time: "20:00", value: 3.8 },
    { time: "22:00", value: 2.9 },
  ],
  differential: [
    { time: "00:00", value: 25 },
    { time: "02:00", value: 28 },
    { time: "04:00", value: 32 },
    { time: "06:00", value: 45 },
    { time: "08:00", value: 52 }, // 기준값 초과
    { time: "10:00", value: 58 }, // 기준값 초과
    { time: "12:00", value: 55 }, // 기준값 초과
    { time: "14:00", value: 48 },
    { time: "16:00", value: 42 },
    { time: "18:00", value: 35 },
    { time: "20:00", value: 30 },
    { time: "22:00", value: 27 },
  ],
}

export const equipmentList = [
  {
    id: "eq-001",
    name: "A호기 펌프",
    department: "생산1부",
    status: "normal",
    lastCheck: "2025-08-20",
  },
  {
    id: "eq-002",
    name: "B호기 보일러",
    department: "생산2부",
    status: "warning",
    lastCheck: "2025-08-18",
  },
  {
    id: "eq-003",
    name: "C호기 컴프레서",
    department: "생산1부",
    status: "error",
    lastCheck: "2025-08-15",
  },
  {
    id: "eq-004",
    name: "D호기 냉각탑",
    department: "생산3부",
    status: "normal",
    lastCheck: "2025-08-21",
  },
  {
    id: "eq-005",
    name: "E호기 터빈",
    department: "생산2부",
    status: "normal",
    lastCheck: "2025-08-19",
  },
]

export const preventiveMaintenanceRecords: PreventiveMaintenanceRecord[] = [
  {
    id: "pmr-001",
    year: "2024",
    unitName: "1호기",
    equipmentName: "터빈",
    maintenanceContent:
      "터빈 블레이드 점검 및 교체 작업. 진동 측정 결과 정상 범위 내 확인. 오일 교환 및 필터 청소 완료.",
    attachments: [
      { name: "터빈점검보고서.pdf", size: 2.5 * 1024 * 1024, type: "application/pdf" },
      { name: "작업전후사진.jpg", size: 1.8 * 1024 * 1024, type: "image/jpeg" },
    ],
    createdAt: "2024-08-15",
    createdBy: "김정비",
    updatedAt: "2024-08-16",
  },
  {
    id: "pmr-002",
    year: "2024",
    unitName: "2호기",
    equipmentName: "보일러",
    maintenanceContent: "보일러 튜브 청소 및 압력 테스트. 안전밸브 동작 확인. 연소실 내부 점검 완료.",
    attachments: [
      {
        name: "보일러점검체크리스트.xlsx",
        size: 0.8 * 1024 * 1024,
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
      { name: "압력테스트결과.pdf", size: 1.2 * 1024 * 1024, type: "application/pdf" },
    ],
    createdAt: "2024-07-20",
    createdBy: "이기술",
    updatedAt: "2024-07-21",
  },
  {
    id: "pmr-003",
    year: "2024",
    unitName: "3호기",
    equipmentName: "펌프",
    maintenanceContent: "원심펌프 임펠러 교체 및 베어링 점검. 진동 측정 및 정렬 작업 수행.",
    attachments: [
      {
        name: "펌프정비작업지시서.docx",
        size: 1.5 * 1024 * 1024,
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      },
    ],
    createdAt: "2024-06-10",
    createdBy: "박엔지니어",
  },
  {
    id: "pmr-004",
    year: "2023",
    unitName: "1호기",
    equipmentName: "컴프레서",
    maintenanceContent: "공기압축기 오버홀 작업. 피스톤 링 교체, 밸브 점검, 냉각시스템 청소 완료.",
    attachments: [
      { name: "컴프레서오버홀보고서.pdf", size: 3.2 * 1024 * 1024, type: "application/pdf" },
      {
        name: "부품교체내역.xlsx",
        size: 0.6 * 1024 * 1024,
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
      { name: "작업현장사진.png", size: 2.1 * 1024 * 1024, type: "image/png" },
    ],
    createdAt: "2023-12-05",
    createdBy: "최기술자",
  },
  {
    id: "pmr-005",
    year: "2023",
    unitName: "4호기",
    equipmentName: "냉각탑",
    maintenanceContent: "냉각탑 팬 모터 교체 및 충징재 청소. 배수 시스템 점검 및 수질 분석 실시.",
    attachments: [{ name: "냉각탑점검결과.pdf", size: 1.9 * 1024 * 1024, type: "application/pdf" }],
    createdAt: "2023-09-18",
    createdBy: "정정비사",
  },
]

export const maintenanceRecords = mockFailureRecords
