"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, Clock, Zap, Database } from "lucide-react"

interface PerformanceMetrics {
  renderTime: number
  apiResponseTime: number
  memoryUsage: number
  chartRenderTime: number
}

export function PerformanceMonitor() {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    renderTime: 0,
    apiResponseTime: 0,
    memoryUsage: 0,
    chartRenderTime: 0,
  })

  useEffect(() => {
    const measurePerformance = () => {
      // 메모리 사용량 측정
      const memoryInfo = (performance as any).memory
      const memoryUsage = memoryInfo ? memoryInfo.usedJSHeapSize / 1024 / 1024 : 0

      // 렌더링 시간 측정
      const renderStart = performance.now()
      requestAnimationFrame(() => {
        const renderTime = performance.now() - renderStart

        setMetrics((prev) => ({
          ...prev,
          renderTime,
          memoryUsage,
        }))
      })
    }

    const interval = setInterval(measurePerformance, 5000)
    measurePerformance()

    return () => clearInterval(interval)
  }, [])

  const getPerformanceStatus = (value: number, thresholds: { good: number; warning: number }) => {
    if (value <= thresholds.good) return "good"
    if (value <= thresholds.warning) return "warning"
    return "critical"
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          성능 모니터링
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex flex-col items-center p-3 bg-gray-50 rounded-lg">
            <Clock className="h-6 w-6 text-blue-500 mb-2" />
            <span className="text-sm text-gray-600">렌더링 시간</span>
            <span className="text-lg font-semibold">{metrics.renderTime.toFixed(2)}ms</span>
            <Badge
              variant={
                getPerformanceStatus(metrics.renderTime, { good: 16, warning: 33 }) === "good"
                  ? "default"
                  : getPerformanceStatus(metrics.renderTime, { good: 16, warning: 33 }) === "warning"
                    ? "secondary"
                    : "destructive"
              }
            >
              {getPerformanceStatus(metrics.renderTime, { good: 16, warning: 33 })}
            </Badge>
          </div>

          <div className="flex flex-col items-center p-3 bg-gray-50 rounded-lg">
            <Zap className="h-6 w-6 text-green-500 mb-2" />
            <span className="text-sm text-gray-600">API 응답</span>
            <span className="text-lg font-semibold">{metrics.apiResponseTime.toFixed(0)}ms</span>
            <Badge
              variant={
                getPerformanceStatus(metrics.apiResponseTime, { good: 200, warning: 500 }) === "good"
                  ? "default"
                  : getPerformanceStatus(metrics.apiResponseTime, { good: 200, warning: 500 }) === "warning"
                    ? "secondary"
                    : "destructive"
              }
            >
              {getPerformanceStatus(metrics.apiResponseTime, { good: 200, warning: 500 })}
            </Badge>
          </div>

          <div className="flex flex-col items-center p-3 bg-gray-50 rounded-lg">
            <Database className="h-6 w-6 text-purple-500 mb-2" />
            <span className="text-sm text-gray-600">메모리 사용량</span>
            <span className="text-lg font-semibold">{metrics.memoryUsage.toFixed(1)}MB</span>
            <Badge
              variant={
                getPerformanceStatus(metrics.memoryUsage, { good: 50, warning: 100 }) === "good"
                  ? "default"
                  : getPerformanceStatus(metrics.memoryUsage, { good: 50, warning: 100 }) === "warning"
                    ? "secondary"
                    : "destructive"
              }
            >
              {getPerformanceStatus(metrics.memoryUsage, { good: 50, warning: 100 })}
            </Badge>
          </div>

          <div className="flex flex-col items-center p-3 bg-gray-50 rounded-lg">
            <Activity className="h-6 w-6 text-orange-500 mb-2" />
            <span className="text-sm text-gray-600">차트 렌더링</span>
            <span className="text-lg font-semibold">{metrics.chartRenderTime.toFixed(2)}ms</span>
            <Badge
              variant={
                getPerformanceStatus(metrics.chartRenderTime, { good: 100, warning: 300 }) === "good"
                  ? "default"
                  : getPerformanceStatus(metrics.chartRenderTime, { good: 100, warning: 300 }) === "warning"
                    ? "secondary"
                    : "destructive"
              }
            >
              {getPerformanceStatus(metrics.chartRenderTime, { good: 100, warning: 300 })}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
