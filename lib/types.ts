// GOMMS 플랫폼 TypeScript 인터페이스 정의

export interface Equipment {
  id: string
  name: string
  type: string
  department: string
  unit: string
  status: "normal" | "warning" | "error"
  lastMaintenance: Date
  location?: string
}

export interface FailureRecord {
  id: string
  equipmentId: string
  equipmentName: string
  date: Date
  workType: string
  description: string
  cause: string
  solution: string
  department: string
  technician: string
  duration: number // 작업 시간 (분)
  attachments: string[]
  status: "pending" | "in-progress" | "completed"
}

export interface OperationHistory {
  id: string
  equipmentId: string
  equipmentName: string
  timestamp: Date
  vibration?: number
  pressure?: number
  temperature?: number
  differentialPressure?: number
  status: "normal" | "warning" | "alarm"
  notes?: string
}

export interface PreventiveMaintenance {
  id: string
  equipmentId: string
  equipmentName: string
  year: number
  plannedDate: Date
  completedDate?: Date
  workDescription: string
  technician: string
  department: string
  attachments: string[]
  status: "planned" | "in-progress" | "completed" | "overdue"
  cost?: number
}

export interface User {
  id: string
  name: string
  role: "executive" | "maintenance" | "operator"
  department: string
  email: string
}

export interface Alert {
  id: string
  type: "failure" | "maintenance" | "operation"
  title: string
  message: string
  timestamp: Date
  priority: "low" | "medium" | "high"
  isRead: boolean
}

export interface PreventiveMaintenanceRecord {
  id: string
  year: string
  unitName: string
  equipmentName: string
  maintenanceContent: string
  attachments?: {
    name: string
    size: number
    type: string
    url?: string
  }[]
  createdAt: string
  createdBy: string
  updatedAt?: string
}

// Supabase: dep_trouble_memo Row 타입 정의 (원본 컬럼명 유지)
export interface DepTroubleMemoRow {
  첨부: string | null
  발행유형: string | null
  진행상태: string | null
  TM번호: number
  호기: string | null
  TM제목: string | null
  발행일자: string | null
  발행자: string | null
  발행부서: string | null
  설계부서: string | null
  "설계부서(2)": string | null
  "설계부서(3)": string | null
  equipment_number: number | null
  설비명칭: string | null
  작업오더: string | null
  증상: string | null
  고장원인: string | null
}

// GOMMS Agent 및 동적 대시보드 타입 정의
export interface DashboardData {
  type: 'dashboard' | 'equipment' | 'maintenance' | 'operation' | 'analysis' | 'realtime' | 'workflow' | 'spatial';
  timestamp: string;
  layout?: 'grid' | 'full' | 'split' | 'overlay';
  theme?: 'light' | 'dark' | 'minimal';
  animations?: boolean;
  data: any;
}

export interface KPI {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  change: string;
}

export interface ChartData {
  id: string;
  type: 'pie' | 'bar' | 'line' | 'area';
  title: string;
  data: Array<{
    label: string;
    value: number;
    color?: string;
  }>;
}

export interface AlertData {
  id: string;
  severity: 'info' | 'warning' | 'error';
  equipment: string;
  message: string;
  timestamp: string;
}

export interface EquipmentParameter {
  name: string;
  value: number;
  unit: string;
  normal_range: [number, number];
  status: 'normal' | 'warning' | 'error';
}

export interface EquipmentDetail {
  equipment_id: string;
  name: string;
  status: 'running' | 'stopped' | 'warning' | 'error';
  efficiency: number;
  last_maintenance: string;
  next_maintenance: string;
  parameters: EquipmentParameter[];
  trends?: {
    efficiency: number[];
    temperature: number[];
    timestamps: string[];
  };
}

export interface MaintenanceSchedule {
  equipment: string;
  type: string;
  date: string;
  priority: 'low' | 'medium' | 'high';
  estimated_hours: number;
}

export interface MaintenanceHistory {
  date: string;
  equipment: string;
  work_type: string;
  technician: string;
  status: 'pending' | 'in-progress' | 'completed';
}

export interface MaintenanceRecommendation {
  equipment: string;
  action: string;
  urgency: 'low' | 'medium' | 'high';
  reason: string;
}

export interface ProductionData {
  current_rate: number;
  target_rate: number;
  daily_output: number;
  daily_target: number;
}

export interface EnergyData {
  consumption: number;
  efficiency: number;
  cost: number;
}

export interface QualityData {
  defect_rate: number;
  target: number;
  trend: 'improving' | 'stable' | 'declining';
}

export interface AnalysisInsight {
  title: string;
  description: string;
  impact: string;
  action: string;
}

export interface Prediction {
  equipment: string;
  parameter: string;
  remaining_days: number;
  confidence: number;
}

export interface Anomaly {
  equipment: string;
  parameter: string;
  detected_at: string;
  severity: 'low' | 'medium' | 'high';
}

// 각 데이터 타입별 구체적인 구조
export interface DashboardFullData {
  kpis: KPI[];
  charts: ChartData[];
  alerts?: AlertData[];
}

export interface EquipmentData {
  equipment_id?: string;
  name?: string;
  status?: string;
  efficiency?: number;
  last_maintenance?: string;
  next_maintenance?: string;
  parameters?: EquipmentParameter[];
  trends?: any;
  equipment_list?: Array<{
    equipment_id: string;
    name: string;
    status: string;
    efficiency: number;
    alerts: number;
  }>;
}

export interface MaintenanceData {
  schedule?: MaintenanceSchedule[];
  history?: MaintenanceHistory[];
  recommendations?: MaintenanceRecommendation[];
}

export interface OperationData {
  production?: ProductionData;
  energy?: EnergyData;
  quality?: QualityData;
}

export interface AnalysisData {
  insights?: AnalysisInsight[];
  predictions?: Prediction[];
  anomalies?: Anomaly[];
}

// 고급 컴포넌트 타입 정의

// MetricCard 관련
export interface MetricCardData {
  id: string;
  title: string;
  value: number | string;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  change?: string;
  sparkline?: number[];
  target?: number;
  status?: 'normal' | 'warning' | 'critical';
  subtitle?: string;
}

// RealTimeChart 관련
export interface RealTimeChartData {
  id: string;
  type: 'realtime';
  title: string;
  timeWindow: number;
  updateInterval?: number;
  smoothing?: boolean;
  data: Array<{
    timestamp: string;
    values: Record<string, number>;
  }>;
  lines: Array<{
    key: string;
    color: string;
    label: string;
  }>;
}

// GaugeChart 관련
export interface GaugeChartData {
  id: string;
  type: 'gauge';
  title: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  ranges: Array<{
    min: number;
    max: number;
    color: string;
    label: string;
  }>;
  needle?: boolean;
  labels?: string[];
}

// CircularProgress 관련
export interface CircularProgressData {
  id: string;
  type: 'circular_progress';
  title: string;
  value: number;
  max: number;
  status?: 'normal' | 'warning' | 'critical';
}

// LiveMonitor 관련
export interface LiveStream {
  id: string;
  name: string;
  value: number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
  history?: number[];
  thresholds: {
    warning: number;
    critical: number;
  };
  trend?: 'up' | 'down' | 'stable';
  lastUpdate?: string;
}

// StatusGrid 관련
export interface StatusGridItem {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'warning' | 'error' | 'maintenance';
  lastUpdate?: string;
  value?: number;
  unit?: string;
  location?: string;
  type?: string;
}

// 실시간 모니터링 데이터
export interface RealtimeData {
  live_streams?: LiveStream[];
  status_grid?: {
    items: StatusGridItem[];
    columns?: number;
    groupBy?: string;
  };
  alerts?: Array<{
    id: string;
    timestamp: string;
    title: string;
    severity: 'info' | 'warning' | 'error' | 'critical';
    equipment?: string;
  }>;
}

// 공간/배치 시각화 데이터
export interface SpatialData {
  floor_plan?: {
    layout: {
      width: number;
      height: number;
      backgroundImage?: string;
    };
    equipment: Array<{
      id: string;
      name: string;
      x: number;
      y: number;
      width: number;
      height: number;
      status: 'normal' | 'warning' | 'error' | 'offline';
      rotation?: number;
      type: 'compressor' | 'pump' | 'motor' | 'tank' | 'conveyor';
    }>;
    connections?: Array<{
      from: string;
      to: string;
      type: 'pipe' | 'electrical' | 'data';
    }>;
  };
  network_topology?: {
    nodes: Array<{
      id: string;
      label: string;
      type: 'equipment' | 'controller' | 'sensor' | 'gateway';
      status: 'online' | 'offline' | 'error';
      x?: number;
      y?: number;
    }>;
    edges: Array<{
      source: string;
      target: string;
      type: 'ethernet' | 'wireless' | 'serial';
      status: 'active' | 'inactive' | 'error';
    }>;
    layout?: 'force' | 'hierarchy' | 'circular';
  };
}

// 워크플로우 데이터
export interface WorkflowData {
  maintenance_workflow?: {
    steps: Array<{
      id: string;
      name: string;
      type: 'start' | 'process' | 'decision' | 'end';
      status: 'pending' | 'active' | 'completed' | 'error' | 'skipped';
      description?: string;
      duration?: number;
      assignee?: string;
    }>;
    connections: Array<{
      from: string;
      to: string;
      condition?: string;
    }>;
  };
  process_flow?: {
    nodes: Array<{
      id: string;
      type: 'task' | 'gateway' | 'event';
      label: string;
      status?: 'pending' | 'running' | 'completed' | 'failed';
      x?: number;
      y?: number;
    }>;
    edges: Array<{
      source: string;
      target: string;
      label?: string;
      condition?: string;
    }>;
  };
}

// 고급 대시보드 데이터 구조 업데이트
export interface DashboardFullDataAdvanced {
  metrics?: MetricCardData[];
  charts?: Array<RealTimeChartData | GaugeChartData | CircularProgressData>;
  alerts?: AlertData[];
  kpis?: KPI[]; // 기존 호환성 유지
}
