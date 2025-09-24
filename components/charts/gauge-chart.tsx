"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from '@/lib/utils'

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
  title?: string
  unit?: string
  size?: 'sm' | 'md' | 'lg'
  animated?: boolean
  className?: string
}

const sizeConfig = {
  sm: { radius: 60, strokeWidth: 8, fontSize: 'text-sm' },
  md: { radius: 80, strokeWidth: 10, fontSize: 'text-base' },
  lg: { radius: 100, strokeWidth: 12, fontSize: 'text-lg' }
}

export function GaugeChart({
  value,
  min,
  max,
  ranges,
  needle = true,
  labels,
  title,
  unit,
  size = 'md',
  animated = true,
  className
}: GaugeChartProps) {
  const [animatedValue, setAnimatedValue] = useState(min)
  const { radius, strokeWidth, fontSize } = sizeConfig[size]
  const svgSize = (radius + strokeWidth) * 2
  const centerX = svgSize / 2
  const centerY = svgSize / 2
  
  // Gauge configuration (180 degrees arc)
  const startAngle = -180
  const endAngle = 0
  const totalAngle = endAngle - startAngle
  
  // Normalize value to 0-1 range
  const normalizedValue = Math.min(Math.max((animatedValue - min) / (max - min), 0), 1)
  
  useEffect(() => {
    if (animated) {
      const duration = 1500 // 1.5 seconds
      const steps = 60
      const stepValue = (value - min) / steps
      const stepDuration = duration / steps

      let currentStep = 0
      let currentValue = min
      
      const timer = setInterval(() => {
        currentStep++
        currentValue += stepValue
        setAnimatedValue(currentValue)
        
        if (currentStep >= steps) {
          setAnimatedValue(value)
          clearInterval(timer)
        }
      }, stepDuration)

      return () => clearInterval(timer)
    } else {
      setAnimatedValue(value)
    }
  }, [value, min, animated])

  const polarToCartesian = (angle: number, r: number) => {
    const angleInRadians = ((angle - 90) * Math.PI) / 180
    return {
      x: centerX + r * Math.cos(angleInRadians),
      y: centerY + r * Math.sin(angleInRadians)
    }
  }

  const createArcPath = (startAngle: number, endAngle: number, radius: number) => {
    const start = polarToCartesian(startAngle, radius)
    const end = polarToCartesian(endAngle, radius)
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1"
    
    return [
      "M", start.x, start.y,
      "A", radius, radius, 0, largeArcFlag, 1, end.x, end.y
    ].join(" ")
  }

  // Create range arcs
  const rangeArcs = ranges.map(range => {
    const rangeStartAngle = startAngle + ((range.min - min) / (max - min)) * totalAngle
    const rangeEndAngle = startAngle + ((range.max - min) / (max - min)) * totalAngle
    
    return {
      ...range,
      path: createArcPath(rangeStartAngle, rangeEndAngle, radius),
      startAngle: rangeStartAngle,
      endAngle: rangeEndAngle
    }
  })

  // Needle angle
  const needleAngle = startAngle + normalizedValue * totalAngle
  const needleEnd = polarToCartesian(needleAngle, radius - strokeWidth / 2)

  return (
    <Card className={cn("overflow-hidden", className)}>
      {title && (
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium text-center">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className="flex flex-col items-center p-6">
        <div className="relative" style={{ width: svgSize, height: svgSize * 0.6 }}>
          <svg
            width={svgSize}
            height={svgSize}
            className="overflow-visible"
            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 60%, 0 60%)' }}
          >
            {/* Background arc */}
            <path
              d={createArcPath(startAngle, endAngle, radius)}
              stroke="#f3f4f6"
              strokeWidth={strokeWidth}
              fill="none"
              strokeLinecap="round"
            />

            {/* Range arcs */}
            {rangeArcs.map((arc, index) => (
              <path
                key={index}
                d={arc.path}
                stroke={arc.color}
                strokeWidth={strokeWidth}
                fill="none"
                strokeLinecap="round"
                className="transition-all duration-300"
                style={{
                  filter: `drop-shadow(0 0 4px ${arc.color}40)`
                }}
              />
            ))}

            {/* Center dot */}
            <circle
              cx={centerX}
              cy={centerY}
              r={strokeWidth / 2}
              fill="#6b7280"
            />

            {/* Needle */}
            {needle && (
              <>
                <line
                  x1={centerX}
                  y1={centerY}
                  x2={needleEnd.x}
                  y2={needleEnd.y}
                  stroke="#374151"
                  strokeWidth={2}
                  strokeLinecap="round"
                  className="transition-all duration-500 ease-out"
                  style={{
                    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))'
                  }}
                />
                <circle
                  cx={centerX}
                  cy={centerY}
                  r={4}
                  fill="#374151"
                />
              </>
            )}

            {/* Scale marks */}
            {[0, 0.25, 0.5, 0.75, 1].map((position, index) => {
              const angle = startAngle + position * totalAngle
              const outerPoint = polarToCartesian(angle, radius + 8)
              const innerPoint = polarToCartesian(angle, radius - 2)
              
              return (
                <line
                  key={index}
                  x1={innerPoint.x}
                  y1={innerPoint.y}
                  x2={outerPoint.x}
                  y2={outerPoint.y}
                  stroke="#9ca3af"
                  strokeWidth={1}
                />
              )
            })}

            {/* Scale labels */}
            {labels && labels.map((label, index) => {
              const position = index / (labels.length - 1)
              const angle = startAngle + position * totalAngle
              const labelPoint = polarToCartesian(angle, radius + 20)
              
              return (
                <text
                  key={index}
                  x={labelPoint.x}
                  y={labelPoint.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="text-xs fill-gray-600"
                  style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                >
                  {label}
                </text>
              )
            })}
          </svg>

          {/* Value display */}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 text-center">
            <div className={cn("font-bold text-gray-900", fontSize)}>
              {animatedValue.toFixed(1)}
              {unit && <span className="text-sm text-gray-500 ml-1">{unit}</span>}
            </div>
            
            {/* Current range label */}
            {(() => {
              const currentRange = ranges.find(range => 
                animatedValue >= range.min && animatedValue <= range.max
              )
              return currentRange && (
                <div 
                  className="text-xs font-medium mt-1"
                  style={{ color: currentRange.color }}
                >
                  {currentRange.label}
                </div>
              )
            })()}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-3 mt-4">
          {ranges.map((range, index) => (
            <div key={index} className="flex items-center space-x-2 text-xs">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: range.color }}
              />
              <span className="text-gray-700">
                {range.label} ({range.min}-{range.max})
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// Preset configurations
export function PerformanceGauge({ value, title }: { value: number; title?: string }) {
  return (
    <GaugeChart
      value={value}
      min={0}
      max={100}
      title={title}
      unit="%"
      ranges={[
        { min: 0, max: 60, color: '#ef4444', label: '낮음' },
        { min: 60, max: 80, color: '#f59e0b', label: '보통' },
        { min: 80, max: 100, color: '#10b981', label: '높음' }
      ]}
      labels={['0', '25', '50', '75', '100']}
    />
  )
}

export function TemperatureGauge({ value, title }: { value: number; title?: string }) {
  return (
    <GaugeChart
      value={value}
      min={0}
      max={120}
      title={title}
      unit="°C"
      ranges={[
        { min: 0, max: 70, color: '#10b981', label: '정상' },
        { min: 70, max: 90, color: '#f59e0b', label: '주의' },
        { min: 90, max: 120, color: '#ef4444', label: '위험' }
      ]}
      labels={['0°C', '30°C', '60°C', '90°C', '120°C']}
    />
  )
}