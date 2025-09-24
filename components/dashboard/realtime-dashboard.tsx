"use client"

import { LiveMonitor } from "@/components/monitoring/live-monitor"
import { StatusGrid } from "@/components/monitoring/status-grid"
import { RealTimeChart } from "@/components/charts/realtime-chart"
import type { RealtimeData } from "@/lib/types"

interface RealtimeDashboardProps {
  data: RealtimeData
  timestamp: string
}

export function RealtimeDashboard({ data, timestamp }: RealtimeDashboardProps) {
  const formatTimestamp = (ts: string) => {
    return new Date(ts).toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getAlertLabel = (severity: string) => {
    switch (severity) {
      case 'critical':
        return '긴급'
      case 'warning':
        return '경고'
      case 'error':
        return '오류'
      case 'info':
        return '정보'
      default:
        return '알림'
    }
  }

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'error':
        return 'bg-red-100 text-red-700'
      case 'warning':
        return 'bg-yellow-100 text-yellow-700'
      case 'info':
        return 'bg-blue-100 text-blue-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  // Calculate summary statistics
  const totalStreams = data.live_streams?.length || 0
  const criticalStreams = data.live_streams?.filter(s => s.status === 'critical').length || 0
  const warningStreams = data.live_streams?.filter(s => s.status === 'warning').length || 0
  const normalStreams = data.live_streams?.filter(s => s.status === 'normal').length || 0

  const totalEquipment = data.status_grid?.items?.length || 0
  const onlineEquipment = data.status_grid?.items?.filter(item => item.status === 'online').length || 0
  const offlineEquipment = data.status_grid?.items?.filter(item => item.status === 'offline').length || 0
  const errorEquipment = data.status_grid?.items?.filter(item => item.status === 'error').length || 0

  return (
    <>
      {/* Header */}
      <div className="px-12 py-8 flex-shrink-0 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-normal text-gray-900 mb-2">
              실시간 모니터링
            </h1>
            <p className="text-sm text-gray-500 font-normal">
              {formatTimestamp(timestamp)} 기준
            </p>
          </div>
          
          {/* Status indicator */}
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm text-gray-600 font-normal">실시간 연결됨</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-12 pb-8">
        {/* Summary Statistics */}
        <section className="py-8 border-b border-gray-100">
          <h2 className="text-lg font-normal text-gray-900 mb-8">현재 상태</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <p className="text-sm text-gray-500 font-normal mb-2">총 스트림</p>
              <p className="text-2xl font-normal text-gray-900 mb-3">{totalStreams}</p>
              <div className="text-xs text-gray-600 space-y-1">
                <p>정상 {normalStreams} · 경고 {warningStreams} · 위험 {criticalStreams}</p>
              </div>
              <div className="w-full bg-gray-100 rounded-sm h-1.5 mt-3">
                <div className="flex h-full rounded-sm overflow-hidden">
                  <div 
                    className="bg-green-600" 
                    style={{ width: `${totalStreams > 0 ? (normalStreams / totalStreams) * 100 : 0}%` }}
                  />
                  <div 
                    className="bg-yellow-600" 
                    style={{ width: `${totalStreams > 0 ? (warningStreams / totalStreams) * 100 : 0}%` }}
                  />
                  <div 
                    className="bg-red-600" 
                    style={{ width: `${totalStreams > 0 ? (criticalStreams / totalStreams) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-500 font-normal mb-2">온라인 설비</p>
              <p className="text-2xl font-normal text-gray-900 mb-3">{onlineEquipment}</p>
              <p className="text-xs text-gray-600">
                전체 {totalEquipment}개 중 {totalEquipment > 0 ? Math.round((onlineEquipment / totalEquipment) * 100) : 0}% 가동
              </p>
              <div className="w-full bg-gray-100 rounded-sm h-1.5 mt-3">
                <div 
                  className="h-1.5 rounded-sm bg-green-600 transition-all duration-500"
                  style={{ width: `${totalEquipment > 0 ? (onlineEquipment / totalEquipment) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-500 font-normal mb-2">오류 설비</p>
              <p className="text-2xl font-normal text-gray-900 mb-3">{errorEquipment}</p>
              <p className="text-xs text-gray-600">
                즉시 조치 필요
              </p>
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-500 font-normal mb-2">오프라인</p>
              <p className="text-2xl font-normal text-gray-900 mb-3">{offlineEquipment}</p>
              <p className="text-xs text-gray-600">
                점검 및 재시작 필요
              </p>
            </div>
          </div>
        </section>

        {/* Live Monitor */}
        {data.live_streams && data.live_streams.length > 0 && (
          <section className="py-8 border-b border-gray-100">
            <h2 className="text-lg font-normal text-gray-900 mb-8">실시간 데이터 스트림</h2>
            <div className="bg-gray-50 p-6 rounded-sm">
              <LiveMonitor
                streams={data.live_streams}
                updateInterval={5000}
                showSparklines={true}
                layout="grid"
              />
            </div>
          </section>
        )}

        {/* Status Grid */}
        {data.status_grid && data.status_grid.items && data.status_grid.items.length > 0 && (
          <section className="py-8 border-b border-gray-100">
            <h2 className="text-lg font-normal text-gray-900 mb-8">설비 상태 그리드</h2>
            <StatusGrid
              items={data.status_grid.items}
              columns={data.status_grid.columns || 4}
              groupBy={data.status_grid.groupBy}
              showSearch={true}
              showFilters={true}
              showLastUpdate={true}
            />
          </section>
        )}

        {/* Real-time Alerts */}
        {data.alerts && data.alerts.length > 0 && (
          <section className="py-8">
            <h2 className="text-lg font-normal text-gray-900 mb-8">실시간 알림</h2>
            <div className="space-y-6">
              {data.alerts.map((alert) => (
                <article key={alert.id} className="py-4 border-b border-gray-100 last:border-b-0">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center space-x-3">
                      <span className={`text-xs px-2 py-1 rounded-sm font-normal ${getAlertColor(alert.severity)}`}>
                        {getAlertLabel(alert.severity)}
                      </span>
                      <h3 className="text-base font-normal text-gray-900">
                        {alert.equipment ? `${alert.equipment} - ${alert.title}` : alert.title}
                      </h3>
                    </div>
                    <time className="text-xs text-gray-500 font-normal">
                      {new Date(alert.timestamp).toLocaleString('ko-KR')}
                    </time>
                  </div>
                  <p className="text-sm text-gray-700 font-normal leading-relaxed">
                    실시간 이벤트가 감지되었습니다.
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {(!data.live_streams || data.live_streams.length === 0) &&
         (!data.status_grid || !data.status_grid.items || data.status_grid.items.length === 0) &&
         (!data.alerts || data.alerts.length === 0) && (
          <section className="py-16 text-center">
            <div className="max-w-md mx-auto">
              <h3 className="text-lg font-normal text-gray-900 mb-4">실시간 데이터 없음</h3>
              <p className="text-sm text-gray-600 font-normal leading-relaxed mb-6">
                현재 실시간으로 모니터링할 데이터가 없습니다.
              </p>
              <p className="text-xs text-gray-500 font-normal">
                데이터 스트림을 설정하거나 설비 연결을 확인해주세요.
              </p>
            </div>
          </section>
        )}
      </div>
    </>
  )
}