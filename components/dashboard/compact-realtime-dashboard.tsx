"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, AlertCircle, Gauge, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"
import type { RealtimeData, LiveStreamData, StatusGridItem } from "@/lib/types"

interface CompactRealtimeDashboardProps {
  data: RealtimeData
  timestamp: string
}

export function CompactRealtimeDashboard({ data, timestamp }: CompactRealtimeDashboardProps) {
  const formatTimestamp = (ts: string) => {
    return new Date(ts).toLocaleString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal':
      case 'online':
        return 'bg-green-50 border-green-200 text-green-700'
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-700'
      case 'critical':
      case 'error':
      case 'offline':
        return 'bg-red-50 border-red-200 text-red-700'
      default:
        return 'bg-gray-50 border-gray-200 text-gray-700'
    }
  }

  const getStatusIcon = (status: string) => {
    const className = cn("h-3 w-3", {
      "text-green-500": status === 'normal' || status === 'online',
      "text-yellow-500": status === 'warning',
      "text-red-500": status === 'critical' || status === 'error' || status === 'offline'
    })
    return <Activity className={className} />
  }

  const renderMiniSparkline = (history?: number[]) => {
    if (!history || history.length < 2) return null
    
    const max = Math.max(...history)
    const min = Math.min(...history)
    const range = max - min || 1
    
    const points = history.map((value, index) => {
      const x = (index / (history.length - 1)) * 50
      const y = 20 - ((value - min) / range) * 15
      return `${x},${y}`
    }).join(' ')

    return (
      <svg width="50" height="20" className="inline-block ml-2">
        <polyline
          points={points}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="text-gray-400"
        />
      </svg>
    )
  }

  // Calculate stats
  const totalStreams = data.live_streams?.length || 0
  const criticalCount = data.live_streams?.filter(s => s.status === 'critical').length || 0
  const warningCount = data.live_streams?.filter(s => s.status === 'warning').length || 0
  
  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Compact Header */}
      <div className="px-6 py-3 bg-white border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <h1 className="text-lg font-medium text-gray-900">실시간 모니터링</h1>
            <div className="flex items-center space-x-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs text-gray-500">Live</span>
            </div>
          </div>
          <span className="text-xs text-gray-500">
            {formatTimestamp(timestamp)}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {/* Status Summary Bar */}
        <div className="grid grid-cols-4 gap-3 mb-4">
          <Card className="bg-white">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">전체</p>
                  <p className="text-lg font-semibold">{totalStreams}</p>
                </div>
                <Activity className="h-4 w-4 text-gray-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">정상</p>
                  <p className="text-lg font-semibold text-green-600">
                    {totalStreams - criticalCount - warningCount}
                  </p>
                </div>
                <div className="w-2 h-2 rounded-full bg-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">주의</p>
                  <p className="text-lg font-semibold text-yellow-600">{warningCount}</p>
                </div>
                <div className="w-2 h-2 rounded-full bg-yellow-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">위험</p>
                  <p className="text-lg font-semibold text-red-600">{criticalCount}</p>
                </div>
                <div className="w-2 h-2 rounded-full bg-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Live Streams - 2 columns */}
          {data.live_streams && data.live_streams.length > 0 && (
            <div className="lg:col-span-2 space-y-4">
              <Card className="bg-white">
                <CardHeader className="pb-2 px-4 pt-3">
                  <CardTitle className="text-sm font-medium text-gray-700">실시간 데이터 스트림</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {data.live_streams.map((stream: LiveStreamData) => (
                      <div
                        key={stream.id}
                        className={cn(
                          "p-3 rounded-lg border",
                          getStatusColor(stream.status)
                        )}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(stream.status)}
                            <span className="text-xs font-medium">{stream.name}</span>
                          </div>
                          <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                            {stream.status === 'normal' ? '정상' : 
                             stream.status === 'warning' ? '주의' : '위험'}
                          </Badge>
                        </div>
                        <div className="flex items-baseline justify-between">
                          <div>
                            <span className="text-lg font-semibold">{stream.value}</span>
                            <span className="text-xs ml-1">{stream.unit}</span>
                          </div>
                          {stream.history && renderMiniSparkline(stream.history)}
                        </div>
                        {stream.thresholds && (
                          <div className="mt-2 text-xs text-gray-500">
                            임계값: {stream.thresholds.warning}/{stream.thresholds.critical}
                          </div>
                        )}
                        {stream.trend && (
                          <div className="mt-1 text-xs">
                            추세: {stream.trend === 'up' ? '상승' : 
                                  stream.trend === 'down' ? '하락' : '안정'}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Status Grid & Alerts - 1 column */}
          <div className="space-y-4">
            {/* Equipment Status */}
            {data.status_grid && data.status_grid.items.length > 0 && (
              <Card className="bg-white">
                <CardHeader className="pb-2 px-4 pt-3">
                  <CardTitle className="text-sm font-medium text-gray-700">설비 상태</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="space-y-2">
                    {data.status_grid.items.slice(0, 5).map((item: StatusGridItem) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                      >
                        <div className="flex items-center space-x-2">
                          <div className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            item.status === 'online' ? 'bg-green-500' :
                            item.status === 'warning' ? 'bg-yellow-500' :
                            item.status === 'error' ? 'bg-red-500' : 'bg-gray-500'
                          )} />
                          <span className="text-xs font-medium text-gray-700">{item.name}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-medium">{item.value}</span>
                          <span className="text-xs text-gray-500 ml-1">{item.unit}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Alerts */}
            {data.alerts && data.alerts.length > 0 && (
              <Card className="bg-white">
                <CardHeader className="pb-2 px-4 pt-3">
                  <CardTitle className="text-sm font-medium text-gray-700 flex items-center justify-between">
                    <span>실시간 알림</span>
                    <Badge variant="secondary" className="text-xs">
                      {data.alerts.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {data.alerts.map((alert) => (
                      <div key={alert.id} className="flex gap-2 p-2 bg-gray-50 rounded">
                        <AlertCircle className={cn(
                          "h-3 w-3 mt-0.5 flex-shrink-0",
                          alert.severity === 'critical' ? 'text-red-500' :
                          alert.severity === 'warning' ? 'text-yellow-500' : 'text-blue-500'
                        )} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-gray-700 truncate">
                            {alert.equipment}
                          </p>
                          <p className="text-xs text-gray-500">
                            {alert.title || alert.message}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}