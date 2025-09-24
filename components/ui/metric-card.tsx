"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Minus, Target, AlertTriangle } from "lucide-react"
import { cn } from '@/lib/utils'

interface MetricCardProps {
  title: string
  value: number | string
  unit?: string
  trend?: 'up' | 'down' | 'stable'
  change?: string
  sparkline?: number[]
  target?: number
  status?: 'normal' | 'warning' | 'critical'
  subtitle?: string
  icon?: React.ReactNode
  animated?: boolean
  precision?: number
  className?: string
  onClick?: () => void
}

export function MetricCard({
  title,
  value,
  unit,
  trend,
  change,
  sparkline,
  target,
  status = 'normal',
  subtitle,
  icon,
  animated = true,
  precision = 1,
  className,
  onClick
}: MetricCardProps) {
  const [animatedValue, setAnimatedValue] = useState<number>(0)
  const [isHovered, setIsHovered] = useState(false)

  const numericValue = typeof value === 'number' ? value : parseFloat(value.toString()) || 0

  useEffect(() => {
    if (animated && typeof value === 'number') {
      const duration = 1000
      const steps = 60
      const stepValue = numericValue / steps
      const stepDuration = duration / steps

      let currentStep = 0
      const timer = setInterval(() => {
        currentStep++
        setAnimatedValue(stepValue * currentStep)
        
        if (currentStep >= steps) {
          setAnimatedValue(numericValue)
          clearInterval(timer)
        }
      }, stepDuration)

      return () => clearInterval(timer)
    } else {
      setAnimatedValue(numericValue)
    }
  }, [numericValue, animated])

  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />
      case 'stable':
        return <Minus className="h-4 w-4 text-gray-500" />
      default:
        return null
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'critical':
        return 'border-red-200 bg-red-50'
      case 'warning':
        return 'border-yellow-200 bg-yellow-50'
      case 'normal':
        return 'border-green-200 bg-green-50'
      default:
        return 'border-gray-200 bg-white'
    }
  }

  const getStatusIndicator = () => {
    switch (status) {
      case 'critical':
        return <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
      case 'warning':
        return <div className="w-2 h-2 rounded-full bg-yellow-500" />
      case 'normal':
        return <div className="w-2 h-2 rounded-full bg-green-500" />
      default:
        return <div className="w-2 h-2 rounded-full bg-gray-300" />
    }
  }

  const Sparkline = ({ data }: { data: number[] }) => {
    if (!data || data.length < 2) return null
    
    const max = Math.max(...data)
    const min = Math.min(...data)
    const range = max - min || 1
    
    const points = data.map((value, index) => {
      const x = (index / (data.length - 1)) * 80
      const y = 30 - ((value - min) / range) * 25
      return `${x},${y}`
    }).join(' ')

    const trendColor = trend === 'up' ? '#10b981' : 
                      trend === 'down' ? '#ef4444' : '#6b7280'

    return (
      <div className="mt-2">
        <svg width="80" height="30" className="opacity-80">
          <defs>
            <linearGradient id={`gradient-${title}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: trendColor, stopOpacity: 0.3 }} />
              <stop offset="100%" style={{ stopColor: trendColor, stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          
          {/* Fill area */}
          <polygon
            points={`0,30 ${points} 80,30`}
            fill={`url(#gradient-${title})`}
          />
          
          {/* Line */}
          <polyline
            points={points}
            fill="none"
            stroke={trendColor}
            strokeWidth="2"
            className="transition-all duration-300"
          />
          
          {/* Data points */}
          {data.map((value, index) => {
            const x = (index / (data.length - 1)) * 80
            const y = 30 - ((value - min) / range) * 25
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="1.5"
                fill={trendColor}
                className="opacity-60"
              />
            )
          })}
        </svg>
      </div>
    )
  }

  const displayValue = typeof value === 'number' 
    ? animatedValue.toFixed(precision)
    : value

  return (
    <Card 
      className={cn(
        "transition-all duration-300 cursor-pointer border",
        "hover:shadow-lg hover:scale-105",
        getStatusColor(),
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-2">
            {icon && (
              <div className="p-2 rounded-lg bg-white/50">
                {icon}
              </div>
            )}
            <div>
              <h3 className="text-sm font-medium text-gray-600">{title}</h3>
              {subtitle && (
                <p className="text-xs text-gray-500">{subtitle}</p>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {getStatusIndicator()}
            {status === 'critical' && (
              <AlertTriangle className="h-4 w-4 text-red-500" />
            )}
          </div>
        </div>

        {/* Main Value */}
        <div className="flex items-end justify-between">
          <div>
            <div className="flex items-baseline space-x-1">
              <span className="text-3xl font-bold text-gray-900">
                {displayValue}
              </span>
              {unit && (
                <span className="text-lg text-gray-500">{unit}</span>
              )}
            </div>
            
            {/* Change indicator */}
            {(trend || change) && (
              <div className="flex items-center space-x-1 mt-1">
                {getTrendIcon()}
                {change && (
                  <span className={cn(
                    "text-sm font-medium",
                    trend === 'up' ? 'text-green-600' :
                    trend === 'down' ? 'text-red-600' :
                    'text-gray-600'
                  )}>
                    {change}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Sparkline */}
          {sparkline && (
            <div className="ml-4">
              <Sparkline data={sparkline} />
            </div>
          )}
        </div>

        {/* Target progress */}
        {target && typeof value === 'number' && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
              <span>목표 달성률</span>
              <span>{((numericValue / target) * 100).toFixed(0)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={cn(
                  "h-2 rounded-full transition-all duration-1000",
                  numericValue >= target ? 'bg-green-500' :
                  numericValue >= target * 0.8 ? 'bg-yellow-500' :
                  'bg-red-500'
                )}
                style={{ 
                  width: `${Math.min((numericValue / target) * 100, 100)}%` 
                }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
              <span>현재: {numericValue.toFixed(precision)}</span>
              <div className="flex items-center space-x-1">
                <Target className="h-3 w-3" />
                <span>목표: {target}</span>
              </div>
            </div>
          </div>
        )}

        {/* Status badge */}
        <div className="mt-4 flex justify-between items-center">
          <Badge 
            variant="outline"
            className={cn(
              "text-xs",
              status === 'normal' ? 'border-green-300 text-green-700 bg-green-50' :
              status === 'warning' ? 'border-yellow-300 text-yellow-700 bg-yellow-50' :
              'border-red-300 text-red-700 bg-red-50'
            )}
          >
            {status === 'normal' ? '정상' :
             status === 'warning' ? '주의' : '위험'}
          </Badge>

          {/* Hover effect indicator */}
          {isHovered && (
            <div className="text-xs text-gray-400">
              클릭하여 상세 보기
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Preset variants
export function PerformanceMetricCard(props: Omit<MetricCardProps, 'unit' | 'icon'>) {
  return (
    <MetricCard 
      {...props} 
      unit="%" 
      icon={<TrendingUp className="h-5 w-5 text-blue-500" />}
    />
  )
}

export function TemperatureMetricCard(props: Omit<MetricCardProps, 'unit' | 'icon'>) {
  return (
    <MetricCard 
      {...props} 
      unit="°C" 
      icon={<div className="w-5 h-5 rounded-full bg-red-500" />}
    />
  )
}

export function CountMetricCard(props: Omit<MetricCardProps, 'unit' | 'icon'>) {
  return (
    <MetricCard 
      {...props} 
      unit="건" 
      precision={0}
      icon={<div className="w-5 h-5 rounded bg-blue-500" />}
    />
  )
}