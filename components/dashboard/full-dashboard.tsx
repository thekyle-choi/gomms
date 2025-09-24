"use client"

import { RealTimeChart } from "@/components/charts/realtime-chart"
import { GaugeChart } from "@/components/charts/gauge-chart"
import { CircularProgress } from "@/components/ui/circular-progress"
import type { 
  DashboardFullData, 
  DashboardFullDataAdvanced,
  KPI, 
  ChartData, 
  AlertData,
  MetricCardData,
  RealTimeChartData,
  GaugeChartData,
  CircularProgressData
} from "@/lib/types"

interface FullDashboardProps {
  data: DashboardFullData | DashboardFullDataAdvanced
  timestamp: string
}

export function FullDashboard({ data, timestamp }: FullDashboardProps) {
  const formatTimestamp = (ts: string) => {
    return new Date(ts).toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getTrendSymbol = (trend: string) => {
    switch (trend) {
      case 'up':
        return '↗'
      case 'down':
        return '↘'
      default:
        return '→'
    }
  }

  const getTrendClass = (trend: string) => {
    switch (trend) {
      case 'up':
        return 'text-green-600'
      case 'down':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getAlertLabel = (severity: string) => {
    switch (severity) {
      case 'error':
        return '오류'
      case 'warning':
        return '경고'
      default:
        return '정보'
    }
  }

  const renderChart = (chart: ChartData) => {
    const total = chart.data.reduce((sum, item) => sum + item.value, 0)
    const maxValue = Math.max(...chart.data.map(d => d.value))
    
    return (
      <div className="space-y-4">
        {chart.data.map((item, index) => (
          <div key={index} className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-normal text-gray-700">{item.label}</span>
              <span className="text-sm font-medium text-gray-900">{item.value}</span>
            </div>
            <div className="w-full bg-gray-100 rounded-sm h-1.5">
              <div 
                className="h-1.5 rounded-sm bg-gray-600 transition-all duration-500"
                style={{ 
                  width: `${(item.value / maxValue) * 100}%`
                }}
              />
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Type guards to check if data has advanced components
  const hasAdvancedMetrics = 'metrics' in data && data.metrics
  const hasAdvancedCharts = 'charts' in data && data.charts && 
    data.charts.some(chart => 'type' in chart && ['realtime', 'gauge', 'circular_progress'].includes(chart.type))

  const renderAdvancedChart = (chart: RealTimeChartData | GaugeChartData | CircularProgressData) => {
    switch (chart.type) {
      case 'realtime':
        return (
          <RealTimeChart
            data={chart.data}
            lines={chart.lines}
            timeWindow={chart.timeWindow}
            updateInterval={chart.updateInterval}
            smoothing={chart.smoothing}
            title={chart.title}
          />
        )
      case 'gauge':
        return (
          <GaugeChart
            value={chart.value}
            min={chart.min}
            max={chart.max}
            ranges={chart.ranges}
            needle={chart.needle}
            labels={chart.labels}
            title={chart.title}
            unit={chart.unit}
          />
        )
      case 'circular_progress':
        return (
          <CircularProgress
            value={chart.value}
            max={chart.max}
            showValue={true}
            animated={true}
            size="lg"
          />
        )
      default:
        return null
    }
  }

  return (
    <>
      {/* Header */}
      <div className="px-12 py-8 flex-shrink-0 border-b border-gray-100">
        <h1 className="text-xl font-normal text-gray-900 mb-2">
          전체 설비 대시보드
        </h1>
        <p className="text-sm text-gray-500 font-normal">
          {formatTimestamp(timestamp)} 기준
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-12 pb-8">
        {/* Advanced Metrics */}
        {hasAdvancedMetrics && (
          <section className="py-8 border-b border-gray-100 last:border-b-0">
            <h2 className="text-lg font-normal text-gray-900 mb-8">주요 지표</h2>
            <div className="space-y-8">
              {(data as DashboardFullDataAdvanced).metrics!.map((metric: MetricCardData) => (
                <div key={metric.id} className="flex items-center justify-between py-4">
                  <div className="flex-1">
                    <h3 className="text-base font-normal text-gray-900 mb-1">{metric.title}</h3>
                    {metric.subtitle && (
                      <p className="text-sm text-gray-500 font-normal">{metric.subtitle}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="flex items-baseline space-x-2">
                      <span className="text-2xl font-normal text-gray-900">{metric.value}</span>
                      <span className="text-sm text-gray-500">{metric.unit}</span>
                      {metric.change && (
                        <span className={`text-sm font-normal ${getTrendClass(metric.trend || 'stable')}`}>
                          {getTrendSymbol(metric.trend || 'stable')} {metric.change}
                        </span>
                      )}
                    </div>
                    {metric.target && (
                      <p className="text-xs text-gray-400 mt-1">목표: {metric.target}{metric.unit}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Legacy KPI (for backward compatibility) */}
        {!hasAdvancedMetrics && data.kpis && data.kpis.length > 0 && (
          <section className="py-8 border-b border-gray-100 last:border-b-0">
            <h2 className="text-lg font-normal text-gray-900 mb-8">주요 지표</h2>
            <div className="space-y-8">
              {data.kpis.map((kpi: KPI) => (
                <div key={kpi.id} className="flex items-center justify-between py-4">
                  <div className="flex-1">
                    <h3 className="text-base font-normal text-gray-900">{kpi.name}</h3>
                  </div>
                  <div className="text-right">
                    <div className="flex items-baseline space-x-2">
                      <span className="text-2xl font-normal text-gray-900">{kpi.value}</span>
                      <span className="text-sm text-gray-500">{kpi.unit}</span>
                      {kpi.change && (
                        <span className={`text-sm font-normal ${getTrendClass(kpi.trend)}`}>
                          {getTrendSymbol(kpi.trend)} {kpi.change}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Advanced Charts */}
        {hasAdvancedCharts && (
          <section className="py-8 border-b border-gray-100 last:border-b-0">
            <h2 className="text-lg font-normal text-gray-900 mb-8">실시간 모니터링</h2>
            <div className="space-y-12">
              {(data as DashboardFullDataAdvanced).charts!
                .filter(chart => 'type' in chart)
                .map((chart) => (
                  <div key={chart.id} className="py-4">
                    <h3 className="text-base font-normal text-gray-700 mb-6">{chart.title}</h3>
                    <div className="bg-gray-50 p-6 rounded-sm">
                      {renderAdvancedChart(chart as RealTimeChartData | GaugeChartData | CircularProgressData)}
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* Legacy Charts */}
        {!hasAdvancedCharts && data.charts && data.charts.length > 0 && (
          <section className="py-8 border-b border-gray-100 last:border-b-0">
            <h2 className="text-lg font-normal text-gray-900 mb-8">데이터 분석</h2>
            <div className="space-y-12">
              {data.charts.map((chart: ChartData) => (
                <div key={chart.id} className="py-4">
                  <h3 className="text-base font-normal text-gray-700 mb-6">{chart.title}</h3>
                  <div className="bg-gray-50 p-6 rounded-sm">
                    {renderChart(chart)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Alerts */}
        {data.alerts && data.alerts.length > 0 && (
          <section className="py-8">
            <h2 className="text-lg font-normal text-gray-900 mb-8">시스템 알림</h2>
            <div className="space-y-6">
              {data.alerts.map((alert: AlertData) => (
                <article key={alert.id} className="py-4 border-b border-gray-100 last:border-b-0">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center space-x-3">
                      <span className={`text-xs px-2 py-1 rounded-sm font-normal ${
                        alert.severity === 'error' ? 'bg-red-100 text-red-700' :
                        alert.severity === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {getAlertLabel(alert.severity)}
                      </span>
                      <h3 className="text-base font-normal text-gray-900">{alert.equipment}</h3>
                    </div>
                    <time className="text-xs text-gray-500 font-normal">
                      {new Date(alert.timestamp).toLocaleString('ko-KR')}
                    </time>
                  </div>
                  <p className="text-sm text-gray-700 font-normal leading-relaxed">
                    {alert.message}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}