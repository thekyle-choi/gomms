"use client"

import { useMemo } from 'react'
import type { DashboardData } from '@/lib/types'
import type { ParsedDashboardData } from '@/hooks/use-dashboard-parser'
import { FullDashboard } from './full-dashboard'
import { CompactFullDashboard } from './compact-full-dashboard'
import { CompactRealtimeDashboard } from './compact-realtime-dashboard'
import { HtmlDashboard } from './html-dashboard'
import { EquipmentDashboard } from './equipment-dashboard'
import { MaintenanceDashboard } from './maintenance-dashboard'
import { OperationDashboard } from './operation-dashboard'
import { AnalysisDashboard } from './analysis-dashboard'
import { RealtimeDashboard } from './realtime-dashboard'
import { DefaultInsightDashboard } from './default-insight-dashboard'
import { DashboardLoading } from '@/components/ui/dashboard-loading'

interface DynamicDashboardProps {
  data: ParsedDashboardData | null
  defaultInsights?: boolean
  isLoading?: boolean
}

export function DynamicDashboard({ data, defaultInsights = true, isLoading = false }: DynamicDashboardProps) {
  const renderDashboard = useMemo(() => {
    // 로딩 중이면 로딩 컴포넌트 표시
    if (isLoading) {
      return <DashboardLoading 
        message="대시보드를 그리는 중입니다" 
        submessage="AI가 데이터를 분석하고 시각화하고 있어요"
        animated={true}
      />
    }

    if (!data) {
      return defaultInsights ? <DefaultInsightDashboard /> : null
    }

    // HTML 타입인 경우 HTML 렌더링
    if (data.type === 'html') {
      return <HtmlDashboard data={data} />
    }

    // 기존 JSON 기반 대시보드 렌더링
    const jsonData = data as DashboardData
    switch (jsonData.type) {
      case 'dashboard':
        // Use compact dashboard for better layout
        return <CompactFullDashboard data={jsonData.data} timestamp={jsonData.timestamp} />
      case 'equipment':
        return <EquipmentDashboard data={jsonData.data} timestamp={jsonData.timestamp} />
      case 'maintenance':
        return <MaintenanceDashboard data={jsonData.data} timestamp={jsonData.timestamp} />
      case 'operation':
        return <OperationDashboard data={jsonData.data} timestamp={jsonData.timestamp} />
      case 'analysis':
        return <AnalysisDashboard data={jsonData.data} timestamp={jsonData.timestamp} />
      case 'realtime':
        // Use compact realtime dashboard for better layout
        return <CompactRealtimeDashboard data={jsonData.data} timestamp={jsonData.timestamp} />
      default:
        return defaultInsights ? <DefaultInsightDashboard /> : null
    }
  }, [data, defaultInsights, isLoading])

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {renderDashboard}
    </div>
  )
}