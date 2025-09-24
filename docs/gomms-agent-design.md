# GOMMS Agent 고급 시각화 시스템 설계 문서

## 개요

Cursor AI와 유사한 차세대 인터페이스로, 우측에 GOMMS Agent 채팅창과 좌측에 고도화된 동적 설비 인사이트 대시보드를 제공하는 시스템입니다. Agent의 응답에서 구조화된 데이터를 파싱하여 실시간으로 현대적이고 인터랙티브한 대시보드 컴포넌트들을 업데이트합니다.

## 디자인 철학 - Modern Minimalism

### 핵심 디자인 원칙
- **Clean Typography**: 깔끔하고 읽기 쉬운 타이포그래피
- **Generous Whitespace**: 충분한 여백으로 시각적 여유 제공
- **Subtle Colors**: 미니멀한 색상 팔레트 (그레이스케일 + 포인트 컬러)
- **Card-based Layout**: 카드 기반의 모듈러 레이아웃
- **Micro-interactions**: 부드러운 애니메이션과 호버 효과
- **Information Hierarchy**: 명확한 정보 계층 구조

### 색상 팔레트
```css
/* Primary Colors */
--gray-50: #f9fafb
--gray-100: #f3f4f6
--gray-200: #e5e7eb
--gray-300: #d1d5db
--gray-600: #4b5563
--gray-900: #111827

/* Accent Colors */
--blue-500: #3b82f6    /* Primary Action */
--green-500: #10b981   /* Success/Normal */
--yellow-500: #f59e0b  /* Warning */
--red-500: #ef4444     /* Error/Critical */
--purple-500: #8b5cf6  /* Analytics */
```

## 시스템 아키텍처

```
┌─────────────────────────────────────────────────────────────┐
│                    GOMMS Platform                           │
├─────────────────────────┬───────────────────────────────────┤
│  좌측: 고급 시각화       │    우측: GOMMS Agent              │
│  동적 대시보드          │    채팅 인터페이스                 │
│                        │                                   │
│  ┌─────────────────┐   │    ┌─────────────────────────┐     │
│  │ 실시간 메트릭    │   │    │  자연어 질문           │     │
│  │ 고급 차트       │   │    │  Agent 응답            │     │
│  │ 3D 시각화       │   │    │  <gomms_data>태그      │     │
│  │ 인터랙티브 맵   │   │    │  실시간 스트리밍        │     │
│  │ 워크플로우      │   │    │                        │     │
│  └─────────────────┘   │    └─────────────────────────┘     │
└─────────────────────────┴───────────────────────────────────┘
                          │
                          ▼
              고급 XML 파싱 & 실시간 렌더링
```

## Agent 프롬프트 시스템

### 시스템 프롬프트

```
당신은 GOMMS(GS Operation Maintenance Management System)의 전문 AI Agent입니다.

## 역할과 목적
- 설비 운영 및 정비 전문가로서 한국어로 응답
- 설비 문제 진단, 정비 계획, 운영 최적화 지원
- 고급 데이터 시각화를 통한 인사이트 제공
- 실시간 모니터링 및 예측 분석 지원

## 응답 형식 규칙
모든 응답은 다음 구조를 따라야 합니다:

1. **일반 설명**: 사용자에게 친근한 한국어 설명
2. **고급 데이터 섹션**: 반드시 <gomms_data> 태그 내에 JSON 형식으로 구조화된 데이터 포함

### 데이터 태그 형식
<gomms_data type="dashboard|equipment|maintenance|operation|analysis|realtime|workflow|spatial">
{
  "type": "데이터 유형",
  "timestamp": "ISO 날짜",
  "layout": "grid|full|split|overlay",
  "theme": "light|dark|minimal",
  "animations": true,
  "data": {
    // 구체적인 데이터 구조
  }
}
</gomms_data>
```

## 고급 컴포넌트 라이브러리

### 1. 메트릭 & KPI 컴포넌트

#### MetricCard - 기본 메트릭 카드
```tsx
interface MetricCardProps {
  title: string
  value: number | string
  unit?: string
  trend?: 'up' | 'down' | 'stable'
  change?: string
  sparkline?: number[]
  target?: number
  status?: 'normal' | 'warning' | 'critical'
}
```

#### AnimatedCounter - 애니메이션 카운터
```tsx
interface AnimatedCounterProps {
  value: number
  duration?: number
  format?: 'number' | 'currency' | 'percentage'
  prefix?: string
  suffix?: string
}
```

#### CircularProgress - 원형 진행률
```tsx
interface CircularProgressProps {
  value: number
  max: number
  size?: 'sm' | 'md' | 'lg' | 'xl'
  thickness?: number
  color?: string
  showValue?: boolean
  animated?: boolean
}
```

#### GaugeChart - 게이지 차트
```tsx
interface GaugeChartProps {
  value: number
  min: number
  max: number
  ranges: Array<{
    min: number
    max: number
    color: string
    label: string
  }>
  needle?: boolean
  labels?: string[]
}
```

### 2. 고급 차트 컴포넌트

#### RealTimeChart - 실시간 차트
```tsx
interface RealTimeChartProps {
  data: Array<{
    timestamp: string
    values: Record<string, number>
  }>
  lines: Array<{
    key: string
    color: string
    label: string
  }>
  timeWindow?: number // minutes
  updateInterval?: number // seconds
  smoothing?: boolean
}
```

#### HeatmapChart - 히트맵
```tsx
interface HeatmapChartProps {
  data: Array<{
    x: string | number
    y: string | number
    value: number
  }>
  colorScale?: string[]
  showLabels?: boolean
  cellSize?: number
}
```

#### SankeyDiagram - 상키 다이어그램
```tsx
interface SankeyDiagramProps {
  nodes: Array<{
    id: string
    label: string
    color?: string
  }>
  links: Array<{
    source: string
    target: string
    value: number
    color?: string
  }>
}
```

#### TreemapChart - 트리맵
```tsx
interface TreemapChartProps {
  data: Array<{
    name: string
    value: number
    children?: TreemapData[]
    color?: string
  }>
  colorScale?: string[]
  showLabels?: boolean
}
```

### 3. 공간 & 배치 시각화

#### FloorPlan - 설비 배치도
```tsx
interface FloorPlanProps {
  layout: {
    width: number
    height: number
    backgroundImage?: string
  }
  equipment: Array<{
    id: string
    name: string
    x: number
    y: number
    width: number
    height: number
    status: 'normal' | 'warning' | 'error' | 'offline'
    rotation?: number
    type: 'compressor' | 'pump' | 'motor' | 'tank' | 'conveyor'
  }>
  connections?: Array<{
    from: string
    to: string
    type: 'pipe' | 'electrical' | 'data'
  }>
  onEquipmentClick?: (equipment: Equipment) => void
}
```

#### NetworkTopology - 네트워크 토폴로지
```tsx
interface NetworkTopologyProps {
  nodes: Array<{
    id: string
    label: string
    type: 'equipment' | 'controller' | 'sensor' | 'gateway'
    status: 'online' | 'offline' | 'error'
    x?: number
    y?: number
  }>
  edges: Array<{
    source: string
    target: string
    type: 'ethernet' | 'wireless' | 'serial'
    status: 'active' | 'inactive' | 'error'
  }>
  layout?: 'force' | 'hierarchy' | 'circular'
}
```

### 4. 시간 기반 컴포넌트

#### Timeline - 이벤트 타임라인
```tsx
interface TimelineProps {
  events: Array<{
    id: string
    timestamp: string
    title: string
    description?: string
    type: 'maintenance' | 'alert' | 'operation' | 'milestone'
    severity?: 'low' | 'medium' | 'high' | 'critical'
    duration?: number // minutes
    equipment?: string
  }>
  timeRange?: {
    start: string
    end: string
  }
  groupBy?: 'equipment' | 'type' | 'severity'
  zoomable?: boolean
}
```

#### GanttChart - 간트 차트
```tsx
interface GanttChartProps {
  tasks: Array<{
    id: string
    name: string
    start: string
    end: string
    progress: number
    dependencies?: string[]
    resources?: string[]
    critical?: boolean
    equipment?: string
  }>
  timeScale?: 'day' | 'week' | 'month'
  showDependencies?: boolean
  editable?: boolean
}
```

#### MaintenanceCalendar - 정비 캘린더
```tsx
interface MaintenanceCalendarProps {
  events: Array<{
    id: string
    title: string
    start: string
    end?: string
    type: 'preventive' | 'corrective' | 'inspection'
    equipment: string
    technician?: string
    priority: 'low' | 'medium' | 'high'
    status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled'
  }>
  view?: 'month' | 'week' | 'day'
  onEventClick?: (event: MaintenanceEvent) => void
  onDateSelect?: (date: string) => void
}
```

### 5. 분석 & 예측 컴포넌트

#### PredictionChart - 예측 차트
```tsx
interface PredictionChartProps {
  historical: Array<{
    timestamp: string
    value: number
    actual: boolean
  }>
  forecast: Array<{
    timestamp: string
    value: number
    confidence: number
    lower?: number
    upper?: number
  }>
  indicators: Array<{
    timestamp: string
    type: 'maintenance' | 'failure' | 'optimization'
    description: string
  }>
}
```

#### AnomalyDetection - 이상 감지
```tsx
interface AnomalyDetectionProps {
  data: Array<{
    timestamp: string
    value: number
    anomaly: boolean
    severity?: 'low' | 'medium' | 'high'
    explanation?: string
  }>
  thresholds: {
    warning: number
    critical: number
  }
  algorithm?: 'statistical' | 'ml' | 'rule-based'
}
```

#### CorrelationMatrix - 상관관계 매트릭스
```tsx
interface CorrelationMatrixProps {
  variables: string[]
  correlations: number[][]
  labels?: string[]
  colorScale?: 'blue' | 'red' | 'green'
  showValues?: boolean
}
```

### 6. 실시간 모니터링

#### LiveMonitor - 실시간 모니터
```tsx
interface LiveMonitorProps {
  streams: Array<{
    id: string
    name: string
    value: number
    unit: string
    status: 'normal' | 'warning' | 'critical'
    history?: number[]
    thresholds: {
      warning: number
      critical: number
    }
  }>
  updateInterval?: number
  maxDataPoints?: number
  showSparklines?: boolean
}
```

#### AlertPanel - 알림 패널
```tsx
interface AlertPanelProps {
  alerts: Array<{
    id: string
    timestamp: string
    title: string
    message: string
    severity: 'info' | 'warning' | 'error' | 'critical'
    equipment?: string
    acknowledged?: boolean
    resolvedAt?: string
  }>
  maxItems?: number
  autoRefresh?: boolean
  groupBy?: 'severity' | 'equipment' | 'time'
  filters?: {
    severity?: string[]
    equipment?: string[]
  }
}
```

#### StatusGrid - 상태 그리드
```tsx
interface StatusGridProps {
  items: Array<{
    id: string
    name: string
    status: 'online' | 'offline' | 'warning' | 'error' | 'maintenance'
    lastUpdate?: string
    value?: number
    unit?: string
  }>
  columns?: number
  groupBy?: string
  sortBy?: 'name' | 'status' | 'lastUpdate'
  showLastUpdate?: boolean
}
```

### 7. 워크플로우 & 프로세스

#### ProcessFlow - 프로세스 플로우
```tsx
interface ProcessFlowProps {
  steps: Array<{
    id: string
    name: string
    type: 'start' | 'process' | 'decision' | 'end'
    status: 'pending' | 'active' | 'completed' | 'error' | 'skipped'
    description?: string
    duration?: number
    assignee?: string
  }>
  connections: Array<{
    from: string
    to: string
    condition?: string
  }>
  direction?: 'horizontal' | 'vertical'
  interactive?: boolean
}
```

#### WorkflowDiagram - 워크플로우 다이어그램
```tsx
interface WorkflowDiagramProps {
  nodes: Array<{
    id: string
    type: 'task' | 'gateway' | 'event'
    label: string
    status?: 'pending' | 'running' | 'completed' | 'failed'
    x?: number
    y?: number
  }>
  edges: Array<{
    source: string
    target: string
    label?: string
    condition?: string
  }>
  editable?: boolean
  onNodeClick?: (node: WorkflowNode) => void
}
```

## 데이터 구조 정의

### 1. dashboard (종합 대시보드)
```json
{
  "type": "dashboard",
  "timestamp": "2024-01-15T10:30:00Z",
  "layout": "grid",
  "theme": "light",
  "animations": true,
  "data": {
    "metrics": [
      {
        "id": "overall_efficiency",
        "title": "전체 가동률",
        "value": 94.2,
        "unit": "%",
        "trend": "up",
        "change": "+2.1",
        "sparkline": [92.1, 93.5, 94.2, 93.8, 94.2],
        "target": 95.0,
        "status": "normal"
      }
    ],
    "charts": [
      {
        "id": "production_trend",
        "type": "realtime",
        "title": "실시간 생산량 추이",
        "timeWindow": 60,
        "data": [
          {
            "timestamp": "2024-01-15T10:25:00Z",
            "values": {"production": 145, "target": 150}
          }
        ],
        "lines": [
          {"key": "production", "color": "#3b82f6", "label": "실제 생산량"},
          {"key": "target", "color": "#94a3b8", "label": "목표 생산량"}
        ]
      }
    ],
    "alerts": [
      {
        "id": "alert_001",
        "timestamp": "2024-01-15T10:25:00Z",
        "title": "압축기-01 진동 증가",
        "message": "진동값이 정상 범위를 초과했습니다",
        "severity": "warning",
        "equipment": "COMP-001",
        "acknowledged": false
      }
    ]
  }
}
```

### 2. equipment (설비 상세)
```json
{
  "type": "equipment",
  "timestamp": "2024-01-15T10:30:00Z",
  "layout": "split",
  "data": {
    "overview": {
      "equipment_id": "COMP-001",
      "name": "메인 압축기",
      "type": "rotary_compressor",
      "status": "running",
      "efficiency": 94.2,
      "last_maintenance": "2024-01-10",
      "next_maintenance": "2024-02-10",
      "location": {
        "building": "A동",
        "floor": 2,
        "x": 150,
        "y": 200
      }
    },
    "parameters": [
      {
        "name": "온도",
        "value": 75.2,
        "unit": "°C",
        "normal_range": [70, 80],
        "status": "normal",
        "history": [74.1, 75.0, 75.2, 75.1]
      }
    ],
    "predictions": [
      {
        "parameter": "베어링 수명",
        "remaining_days": 45,
        "confidence": 0.85,
        "recommendation": "교체 계획 수립 권장"
      }
    ],
    "maintenance_history": [
      {
        "date": "2024-01-10",
        "type": "예방정비",
        "work": "필터 교체",
        "technician": "김정비",
        "duration": 120
      }
    ]
  }
}
```

### 3. realtime (실시간 모니터링)
```json
{
  "type": "realtime",
  "timestamp": "2024-01-15T10:30:00Z",
  "layout": "grid",
  "animations": true,
  "data": {
    "live_streams": [
      {
        "id": "temp_stream",
        "name": "평균 온도",
        "value": 72.5,
        "unit": "°C",
        "status": "normal",
        "history": [72.1, 72.3, 72.5],
        "thresholds": {"warning": 80, "critical": 85}
      }
    ],
    "status_grid": {
      "items": [
        {
          "id": "COMP-001",
          "name": "압축기-01",
          "status": "online",
          "lastUpdate": "2024-01-15T10:29:45Z",
          "value": 94.2,
          "unit": "%"
        }
      ],
      "columns": 4
    },
    "alerts": [
      {
        "id": "rt_alert_001",
        "timestamp": "2024-01-15T10:29:30Z",
        "title": "펌프-02 압력 상승",
        "severity": "warning",
        "equipment": "PUMP-002"
      }
    ]
  }
}
```

### 4. spatial (공간/배치)
```json
{
  "type": "spatial",
  "timestamp": "2024-01-15T10:30:00Z",
  "layout": "full",
  "data": {
    "floor_plan": {
      "layout": {
        "width": 800,
        "height": 600,
        "backgroundImage": "/floor-plan.svg"
      },
      "equipment": [
        {
          "id": "COMP-001",
          "name": "압축기-01",
          "x": 150,
          "y": 200,
          "width": 60,
          "height": 40,
          "status": "normal",
          "type": "compressor",
          "rotation": 0
        }
      ],
      "connections": [
        {
          "from": "COMP-001",
          "to": "TANK-001",
          "type": "pipe"
        }
      ]
    },
    "network_topology": {
      "nodes": [
        {
          "id": "PLC-001",
          "label": "메인 PLC",
          "type": "controller",
          "status": "online"
        }
      ],
      "edges": [
        {
          "source": "PLC-001",
          "target": "COMP-001",
          "type": "ethernet",
          "status": "active"
        }
      ],
      "layout": "force"
    }
  }
}
```

### 5. workflow (워크플로우)
```json
{
  "type": "workflow",
  "timestamp": "2024-01-15T10:30:00Z",
  "layout": "full",
  "data": {
    "maintenance_workflow": {
      "steps": [
        {
          "id": "step_1",
          "name": "고장 신고 접수",
          "type": "start",
          "status": "completed",
          "duration": 5
        },
        {
          "id": "step_2",
          "name": "현장 점검",
          "type": "process",
          "status": "active",
          "assignee": "김정비"
        }
      ],
      "connections": [
        {"from": "step_1", "to": "step_2"}
      ]
    },
    "process_flow": {
      "nodes": [
        {
          "id": "task_1",
          "type": "task",
          "label": "진단",
          "status": "running"
        }
      ],
      "edges": [
        {
          "source": "task_1",
          "target": "task_2",
          "condition": "정상"
        }
      ]
    }
  }
}
```

## UI/UX 가이드라인

### 카드 디자인
```css
.metric-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #f3f4f6;
  transition: all 0.2s ease;
}

.metric-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}
```

### 애니메이션 가이드라인
```css
/* 부드러운 등장 효과 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 데이터 변경 시 펄스 효과 */
@keyframes pulse {
  0% { background-color: #f3f4f6; }
  50% { background-color: #dbeafe; }
  100% { background-color: #f3f4f6; }
}
```

### 반응형 그리드
```css
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  padding: 24px;
}

@media (min-width: 1024px) {
  .dashboard-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 1440px) {
  .dashboard-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
```

## 구현 우선순위

### Phase 1: 핵심 고급 컴포넌트 (1-2주)
1. RealTimeChart, HeatmapChart
2. CircularProgress, GaugeChart  
3. LiveMonitor, StatusGrid
4. AlertPanel 고도화

### Phase 2: 공간 & 워크플로우 (2-3주)
1. FloorPlan 컴포넌트
2. Timeline, GanttChart
3. ProcessFlow, WorkflowDiagram
4. NetworkTopology

### Phase 3: 예측 & 분석 (3-4주)
1. PredictionChart
2. AnomalyDetection
3. CorrelationMatrix
4. SankeyDiagram, TreemapChart

### Phase 4: 고급 기능 & 최적화 (4-5주)
1. 실시간 데이터 스트리밍
2. 3D 시각화 (Three.js 통합)
3. 사용자 커스터마이징
4. 성능 최적화 및 캐싱

이 고도화된 시스템으로 산업용 IoT 플랫폼 수준의 시각화와 사용자 경험을 제공할 수 있습니다.