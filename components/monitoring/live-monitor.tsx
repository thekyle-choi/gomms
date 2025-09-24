"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown, Activity, AlertTriangle, CheckCircle, XCircle } from "lucide-react"
import { cn } from '@/lib/utils'

interface LiveStream {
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
  trend?: 'up' | 'down' | 'stable'
  lastUpdate?: string
}

interface LiveMonitorProps {
  streams: LiveStream[]
  updateInterval?: number
  maxDataPoints?: number
  showSparklines?: boolean
  title?: string
  layout?: 'grid' | 'list'
  onStreamClick?: (stream: LiveStream) => void
}

export function LiveMonitor({
  streams,
  updateInterval = 5000,
  maxDataPoints = 20,
  showSparklines = true,
  title = "실시간 모니터링",
  layout = 'grid',
  onStreamClick
}: LiveMonitorProps) {
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const [isConnected, setIsConnected] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date())
    }, updateInterval)

    return () => clearInterval(interval)
  }, [updateInterval])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'normal':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case 'critical':
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Activity className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal':
        return 'border-green-200 bg-green-50'
      case 'warning':
        return 'border-yellow-200 bg-yellow-50'
      case 'critical':
        return 'border-red-200 bg-red-50'
      default:
        return 'border-gray-200 bg-gray-50'
    }
  }

  const getTrendIcon = (trend?: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-3 w-3 text-green-500" />
      case 'down':
        return <TrendingDown className="h-3 w-3 text-red-500" />
      default:
        return null
    }
  }

  const Sparkline = ({ data, status }: { data: number[], status: string }) => {
    if (!data || data.length < 2) return null
    
    const max = Math.max(...data)
    const min = Math.min(...data)
    const range = max - min || 1
    
    const points = data.map((value, index) => {
      const x = (index / (data.length - 1)) * 60
      const y = 20 - ((value - min) / range) * 15
      return `${x},${y}`
    }).join(' ')

    const strokeColor = status === 'critical' ? '#ef4444' : 
                       status === 'warning' ? '#f59e0b' : '#10b981'

    return (
      <svg width="60" height="20" className="inline-block">
        <polyline
          points={points}
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.5"
          className="transition-all duration-300"
        />
      </svg>
    )
  }

  const StreamCard = ({ stream }: { stream: LiveStream }) => {
    const percentage = stream.thresholds.critical > 0 
      ? Math.min((stream.value / stream.thresholds.critical) * 100, 100)
      : 0

    return (
      <Card 
        className={cn(
          "transition-all duration-200 cursor-pointer hover:shadow-md",
          getStatusColor(stream.status)
        )}
        onClick={() => onStreamClick?.(stream)}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              {getStatusIcon(stream.status)}
              <h3 className="font-medium text-gray-900 text-sm truncate">
                {stream.name}
              </h3>
            </div>
            {stream.trend && getTrendIcon(stream.trend)}
          </div>

          <div className="flex items-end justify-between mb-2">
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {stream.value.toFixed(1)}
                <span className="text-sm text-gray-500 ml-1">{stream.unit}</span>
              </div>
              {stream.lastUpdate && (
                <div className="text-xs text-gray-500">
                  {new Date(stream.lastUpdate).toLocaleTimeString('ko-KR')}
                </div>
              )}
            </div>
            
            {showSparklines && stream.history && (
              <Sparkline data={stream.history} status={stream.status} />
            )}
          </div>

          {/* Progress bar showing value relative to critical threshold */}
          <div className="space-y-1">
            <Progress 
              value={percentage} 
              className="h-2"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>경고: {stream.thresholds.warning}</span>
              <span>위험: {stream.thresholds.critical}</span>
            </div>
          </div>

          {/* Status badge */}
          <div className="mt-2">
            <Badge 
              variant="outline" 
              className={cn(
                "text-xs",
                stream.status === 'normal' ? 'border-green-300 text-green-700' :
                stream.status === 'warning' ? 'border-yellow-300 text-yellow-700' :
                'border-red-300 text-red-700'
              )}
            >
              {stream.status === 'normal' ? '정상' :
               stream.status === 'warning' ? '경고' : '위험'}
            </Badge>
          </div>
        </CardContent>
      </Card>
    )
  }

  const StreamListItem = ({ stream }: { stream: LiveStream }) => (
    <div 
      className={cn(
        "flex items-center justify-between p-4 border border-gray-200 rounded-lg transition-all duration-200 cursor-pointer hover:shadow-sm",
        getStatusColor(stream.status)
      )}
      onClick={() => onStreamClick?.(stream)}
    >
      <div className="flex items-center space-x-4">
        {getStatusIcon(stream.status)}
        <div>
          <h3 className="font-medium text-gray-900">{stream.name}</h3>
          {stream.lastUpdate && (
            <p className="text-xs text-gray-500">
              마지막 업데이트: {new Date(stream.lastUpdate).toLocaleTimeString('ko-KR')}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {showSparklines && stream.history && (
          <Sparkline data={stream.history} status={stream.status} />
        )}
        
        <div className="text-right">
          <div className="flex items-center space-x-1">
            <span className="text-xl font-bold text-gray-900">
              {stream.value.toFixed(1)}
            </span>
            <span className="text-sm text-gray-500">{stream.unit}</span>
            {stream.trend && getTrendIcon(stream.trend)}
          </div>
          
          <Badge 
            variant="outline" 
            className={cn(
              "text-xs mt-1",
              stream.status === 'normal' ? 'border-green-300 text-green-700' :
              stream.status === 'warning' ? 'border-yellow-300 text-yellow-700' :
              'border-red-300 text-red-700'
            )}
          >
            {stream.status === 'normal' ? '정상' :
             stream.status === 'warning' ? '경고' : '위험'}
          </Badge>
        </div>
      </div>
    </div>
  )

  const criticalCount = streams.filter(s => s.status === 'critical').length
  const warningCount = streams.filter(s => s.status === 'warning').length
  const normalCount = streams.filter(s => s.status === 'normal').length

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium">{title}</CardTitle>
          <div className="flex items-center space-x-2">
            <div className={cn(
              "w-2 h-2 rounded-full",
              isConnected ? "bg-green-500" : "bg-red-500"
            )} />
            <span className="text-xs text-gray-500">
              {lastUpdate.toLocaleTimeString('ko-KR')}
            </span>
          </div>
        </div>
        
        {/* Summary */}
        <div className="flex space-x-4 text-sm">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span>정상 {normalCount}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 rounded-full bg-yellow-500" />
            <span>경고 {warningCount}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <span>위험 {criticalCount}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {layout === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {streams.map(stream => (
              <StreamCard key={stream.id} stream={stream} />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {streams.map(stream => (
              <StreamListItem key={stream.id} stream={stream} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}