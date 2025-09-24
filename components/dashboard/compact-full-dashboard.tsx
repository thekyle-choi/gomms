"use client"

import { MetricCard } from "@/components/ui/metric-card"
import { RealTimeChart } from "@/components/charts/realtime-chart"
import { GaugeChart } from "@/components/charts/gauge-chart"
import { CircularProgress } from "@/components/ui/circular-progress"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, Activity, Gauge, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"
import type { 
  DashboardFullData, 
  DashboardFullDataAdvanced,
  MetricCardData,
  RealTimeChartData,
  GaugeChartData,
  CircularProgressData,
  AlertData
} from "@/lib/types"

interface CompactFullDashboardProps {
  data: DashboardFullData | DashboardFullDataAdvanced
  timestamp: string
}

export function CompactFullDashboard({ data, timestamp }: CompactFullDashboardProps) {
  const hasAdvancedMetrics = 'metrics' in data && data.metrics
  const hasAdvancedCharts = 'charts' in data && data.charts

  const formatTimestamp = (ts: string) => {
    return new Date(ts).toLocaleString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const renderCompactChart = (chart: RealTimeChartData | GaugeChartData | CircularProgressData) => {
    switch (chart.type) {
      case 'realtime':
        return (
          <div className="h-40">
            <RealTimeChart
              data={chart.data}
              lines={chart.lines}
              timeWindow={chart.timeWindow}
              updateInterval={chart.updateInterval}
              smoothing={chart.smoothing}
              title=""
            />
          </div>
        )
      case 'gauge':
        return (
          <div className="h-32 flex items-center justify-center">
            <GaugeChart
              value={chart.value}
              min={chart.min}
              max={chart.max}
              ranges={chart.ranges}
              needle={chart.needle}
              labels={chart.labels}
              title=""
              unit={chart.unit}
            />
          </div>
        )
      case 'circular_progress':
        return (
          <div className="h-32 flex items-center justify-center">
            <CircularProgress
              value={chart.value}
              max={chart.max}
              showValue={true}
              animated={true}
              size="md"
            />
          </div>
        )
      default:
        return null
    }
  }

  const getAlertIcon = (severity: string) => {
    const className = cn("h-3 w-3", {
      "text-red-500": severity === 'error',
      "text-yellow-500": severity === 'warning',
      "text-blue-500": severity === 'info'
    })
    return <AlertCircle className={className} />
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Compact Header */}
      <div className="px-6 py-3 bg-white border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-medium text-gray-900">
            설비 운영 대시보드
          </h1>
          <span className="text-xs text-gray-500">
            {formatTimestamp(timestamp)} 업데이트
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {/* Metrics Grid */}
        {hasAdvancedMetrics && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            {(data as DashboardFullDataAdvanced).metrics!.slice(0, 4).map((metric: MetricCardData) => (
              <Card key={metric.id} className="bg-white hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-xs text-gray-600 font-medium">{metric.title}</p>
                      <div className="flex items-baseline mt-1">
                        <span className="text-xl font-semibold text-gray-900">{metric.value}</span>
                        <span className="text-xs text-gray-500 ml-1">{metric.unit}</span>
                      </div>
                    </div>
                    {metric.trend && (
                      <Badge variant="secondary" className={cn(
                        "text-xs px-1.5 py-0.5",
                        metric.trend === 'up' ? 'bg-green-50 text-green-700' :
                        metric.trend === 'down' ? 'bg-red-50 text-red-700' :
                        'bg-gray-50 text-gray-700'
                      )}>
                        {metric.trend === 'up' ? '↑' : metric.trend === 'down' ? '↓' : '→'} 
                        {metric.change}
                      </Badge>
                    )}
                  </div>
                  {metric.sparkline && metric.sparkline.length > 0 && (
                    <div className="mt-2 h-8">
                      <svg className="w-full h-full">
                        <polyline
                          points={metric.sparkline.map((v, i) => 
                            `${(i / (metric.sparkline.length - 1)) * 100},${30 - (v / Math.max(...metric.sparkline)) * 25}`
                          ).join(' ')}
                          fill="none"
                          stroke={metric.trend === 'up' ? '#10b981' : metric.trend === 'down' ? '#ef4444' : '#6b7280'}
                          strokeWidth="1.5"
                        />
                      </svg>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Charts Section - 2 columns */}
          <div className="lg:col-span-2 space-y-4">
            {hasAdvancedCharts && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(data as DashboardFullDataAdvanced).charts!
                  .filter(chart => 'type' in chart)
                  .slice(0, 4)
                  .map((chart) => (
                    <Card key={chart.id} className="bg-white">
                      <CardHeader className="pb-2 px-4 pt-3">
                        <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                          {chart.type === 'realtime' && <Activity className="h-3 w-3" />}
                          {chart.type === 'gauge' && <Gauge className="h-3 w-3" />}
                          {chart.type === 'circular_progress' && <TrendingUp className="h-3 w-3" />}
                          {chart.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="px-4 pb-4">
                        {renderCompactChart(chart as RealTimeChartData | GaugeChartData | CircularProgressData)}
                      </CardContent>
                    </Card>
                  ))}
              </div>
            )}

            {/* Additional Metrics */}
            {hasAdvancedMetrics && (data as DashboardFullDataAdvanced).metrics!.length > 4 && (
              <Card className="bg-white">
                <CardHeader className="pb-2 px-4 pt-3">
                  <CardTitle className="text-sm font-medium text-gray-700">추가 지표</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                    {(data as DashboardFullDataAdvanced).metrics!.slice(4).map((metric: MetricCardData) => (
                      <div key={metric.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                        <div>
                          <p className="text-xs text-gray-600">{metric.title}</p>
                          {metric.subtitle && <p className="text-xs text-gray-400">{metric.subtitle}</p>}
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-medium text-gray-900">{metric.value}</span>
                          <span className="text-xs text-gray-500 ml-1">{metric.unit}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Alerts Section - 1 column */}
          <div className="space-y-4">
            {data.alerts && data.alerts.length > 0 && (
              <Card className="bg-white h-fit">
                <CardHeader className="pb-2 px-4 pt-3">
                  <CardTitle className="text-sm font-medium text-gray-700 flex items-center justify-between">
                    <span>실시간 알림</span>
                    <Badge variant="secondary" className="text-xs">
                      {data.alerts.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {data.alerts.map((alert: AlertData) => (
                      <div key={alert.id} className="flex gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className="flex-shrink-0 mt-0.5">
                          {getAlertIcon(alert.severity)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-gray-900 truncate">
                            {alert.equipment}
                          </p>
                          <p className="text-xs text-gray-600 mt-0.5">
                            {alert.title || alert.message}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(alert.timestamp).toLocaleTimeString('ko-KR', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Stats */}
            <Card className="bg-white">
              <CardHeader className="pb-2 px-4 pt-3">
                <CardTitle className="text-sm font-medium text-gray-700">운영 요약</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">가동 설비</span>
                    <Badge className="bg-green-50 text-green-700 text-xs">
                      정상 12/15
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">금일 정비</span>
                    <Badge className="bg-blue-50 text-blue-700 text-xs">
                      예정 3건
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">평균 효율</span>
                    <span className="text-sm font-medium text-gray-900">94.2%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}