"use client"

import { useEffect, useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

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
  height?: number
  title?: string
}

export function RealTimeChart({ 
  data, 
  lines, 
  timeWindow = 60, 
  updateInterval = 5,
  smoothing = false,
  height = 200,
  title
}: RealTimeChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [dimensions, setDimensions] = useState({ width: 0, height })
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry) {
        setDimensions({
          width: entry.contentRect.width,
          height: height
        })
      }
    })

    resizeObserver.observe(canvas.parentElement!)
    return () => resizeObserver.disconnect()
  }, [height])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !data.length || !dimensions.width) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size for high DPI displays
    const dpr = window.devicePixelRatio || 1
    canvas.width = dimensions.width * dpr
    canvas.height = dimensions.height * dpr
    canvas.style.width = `${dimensions.width}px`
    canvas.style.height = `${dimensions.height}px`
    ctx.scale(dpr, dpr)

    // Clear canvas
    ctx.clearRect(0, 0, dimensions.width, dimensions.height)

    // Chart configuration
    const padding = { top: 20, right: 20, bottom: 40, left: 60 }
    const chartWidth = dimensions.width - padding.left - padding.right
    const chartHeight = dimensions.height - padding.top - padding.bottom

    // Get time range
    const now = new Date()
    const startTime = new Date(now.getTime() - timeWindow * 60 * 1000)
    
    // Filter data within time window
    const filteredData = data.filter(d => {
      const timestamp = new Date(d.timestamp)
      return timestamp >= startTime && timestamp <= now
    })

    if (filteredData.length === 0) return

    // Get value ranges for all lines
    const allValues = filteredData.flatMap(d => 
      lines.map(line => d.values[line.key] || 0)
    )
    const minValue = Math.min(...allValues)
    const maxValue = Math.max(...allValues)
    const valueRange = maxValue - minValue || 1

    // Helper functions
    const timeToX = (timestamp: string) => {
      const time = new Date(timestamp).getTime()
      const startMs = startTime.getTime()
      const nowMs = now.getTime()
      return padding.left + (chartWidth * (time - startMs)) / (nowMs - startMs)
    }

    const valueToY = (value: number) => {
      return padding.top + chartHeight - ((value - minValue) / valueRange) * chartHeight
    }

    // Draw grid lines
    ctx.strokeStyle = '#f3f4f6'
    ctx.lineWidth = 1

    // Horizontal grid lines
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + (chartHeight / 5) * i
      ctx.beginPath()
      ctx.moveTo(padding.left, y)
      ctx.lineTo(padding.left + chartWidth, y)
      ctx.stroke()
    }

    // Vertical grid lines (time)
    for (let i = 0; i <= 6; i++) {
      const x = padding.left + (chartWidth / 6) * i
      ctx.beginPath()
      ctx.moveTo(x, padding.top)
      ctx.lineTo(x, padding.top + chartHeight)
      ctx.stroke()
    }

    // Draw lines
    lines.forEach(line => {
      const lineData = filteredData.filter(d => d.values[line.key] !== undefined)
      if (lineData.length === 0) return

      ctx.strokeStyle = line.color
      ctx.lineWidth = 2
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      ctx.beginPath()
      
      lineData.forEach((point, index) => {
        const x = timeToX(point.timestamp)
        const y = valueToY(point.values[line.key])
        
        if (index === 0) {
          ctx.moveTo(x, y)
        } else {
          if (smoothing) {
            // Smooth curve using quadratic bezier
            const prevPoint = lineData[index - 1]
            const prevX = timeToX(prevPoint.timestamp)
            const prevY = valueToY(prevPoint.values[line.key])
            const cpX = (prevX + x) / 2
            const cpY = (prevY + y) / 2
            ctx.quadraticCurveTo(cpX, prevY, x, y)
          } else {
            ctx.lineTo(x, y)
          }
        }
      })
      
      ctx.stroke()

      // Draw data points
      ctx.fillStyle = line.color
      lineData.forEach(point => {
        const x = timeToX(point.timestamp)
        const y = valueToY(point.values[line.key])
        ctx.beginPath()
        ctx.arc(x, y, 3, 0, 2 * Math.PI)
        ctx.fill()
      })
    })

    // Draw axes
    ctx.strokeStyle = '#e5e7eb'
    ctx.lineWidth = 1
    
    // Y-axis
    ctx.beginPath()
    ctx.moveTo(padding.left, padding.top)
    ctx.lineTo(padding.left, padding.top + chartHeight)
    ctx.stroke()
    
    // X-axis
    ctx.beginPath()
    ctx.moveTo(padding.left, padding.top + chartHeight)
    ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight)
    ctx.stroke()

    // Draw labels
    ctx.fillStyle = '#6b7280'
    ctx.font = '12px Inter, system-ui, sans-serif'
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'

    // Y-axis labels
    for (let i = 0; i <= 5; i++) {
      const value = minValue + (valueRange / 5) * (5 - i)
      const y = padding.top + (chartHeight / 5) * i
      ctx.fillText(value.toFixed(1), padding.left - 10, y)
    }

    // X-axis labels (time)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    for (let i = 0; i <= 6; i++) {
      const time = new Date(startTime.getTime() + (timeWindow * 60 * 1000 / 6) * i)
      const x = padding.left + (chartWidth / 6) * i
      const timeStr = time.toLocaleTimeString('ko-KR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
      ctx.fillText(timeStr, x, padding.top + chartHeight + 10)
    }

  }, [data, lines, dimensions, timeWindow, smoothing])

  return (
    <Card className="overflow-hidden">
      {title && (
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className="p-0">
        <div className="relative">
          <canvas
            ref={canvasRef}
            className="w-full"
            style={{ height: `${height}px` }}
          />
          
          {/* Legend */}
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-sm border">
            <div className="space-y-2">
              {lines.map(line => (
                <div key={line.key} className="flex items-center space-x-2 text-sm">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: line.color }}
                  />
                  <span className="text-gray-700">{line.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}