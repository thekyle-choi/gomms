"use client"

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

interface CircularProgressProps {
  value: number
  max: number
  size?: 'sm' | 'md' | 'lg' | 'xl'
  thickness?: number
  color?: string
  showValue?: boolean
  animated?: boolean
  className?: string
  children?: React.ReactNode
}

const sizeConfig = {
  sm: { radius: 20, fontSize: 'text-xs' },
  md: { radius: 30, fontSize: 'text-sm' },
  lg: { radius: 40, fontSize: 'text-base' },
  xl: { radius: 60, fontSize: 'text-lg' }
}

export function CircularProgress({
  value,
  max,
  size = 'md',
  thickness = 4,
  color = '#3b82f6',
  showValue = true,
  animated = true,
  className,
  children
}: CircularProgressProps) {
  const [animatedValue, setAnimatedValue] = useState(0)
  const { radius, fontSize } = sizeConfig[size]
  const svgSize = (radius + thickness) * 2
  const circumference = 2 * Math.PI * radius
  const percentage = Math.min(Math.max(value / max, 0), 1)
  const strokeDasharray = `${circumference} ${circumference}`
  const strokeDashoffset = circumference - (animatedValue * circumference)

  useEffect(() => {
    if (animated) {
      const duration = 1000 // 1 second
      const steps = 60
      const stepValue = percentage / steps
      const stepDuration = duration / steps

      let currentStep = 0
      const timer = setInterval(() => {
        currentStep++
        setAnimatedValue(stepValue * currentStep)
        
        if (currentStep >= steps) {
          setAnimatedValue(percentage)
          clearInterval(timer)
        }
      }, stepDuration)

      return () => clearInterval(timer)
    } else {
      setAnimatedValue(percentage)
    }
  }, [percentage, animated])

  return (
    <div 
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: svgSize, height: svgSize }}
    >
      <svg
        width={svgSize}
        height={svgSize}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={svgSize / 2}
          cy={svgSize / 2}
          r={radius}
          stroke="#f3f4f6"
          strokeWidth={thickness}
          fill="none"
          className="opacity-20"
        />
        
        {/* Progress circle */}
        <circle
          cx={svgSize / 2}
          cy={svgSize / 2}
          r={radius}
          stroke={color}
          strokeWidth={thickness}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          className={cn(
            "transition-all duration-300 ease-out",
            animated && "animate-in"
          )}
          style={{
            filter: `drop-shadow(0 0 6px ${color}40)`
          }}
        />
      </svg>
      
      {/* Center content */}
      <div className="absolute inset-0 flex items-center justify-center">
        {children || (showValue && (
          <div className="text-center">
            <div className={cn("font-bold text-gray-900", fontSize)}>
              {Math.round(value)}
            </div>
            {max !== 100 && (
              <div className="text-xs text-gray-500">
                / {max}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// Preset variations
export function CircularProgressPercentage(props: Omit<CircularProgressProps, 'max' | 'showValue'>) {
  return (
    <CircularProgress {...props} max={100}>
      <div className="text-center">
        <div className={cn("font-bold text-gray-900", sizeConfig[props.size || 'md'].fontSize)}>
          {Math.round(props.value)}%
        </div>
      </div>
    </CircularProgress>
  )
}

export function CircularProgressWithStatus({
  value,
  max,
  status,
  ...props
}: CircularProgressProps & { status?: 'normal' | 'warning' | 'critical' }) {
  const statusColors = {
    normal: '#10b981',
    warning: '#f59e0b', 
    critical: '#ef4444'
  }

  const statusColor = status ? statusColors[status] : props.color

  return (
    <CircularProgress 
      {...props} 
      value={value} 
      max={max} 
      color={statusColor}
    >
      <div className="text-center">
        <div className={cn("font-bold", sizeConfig[props.size || 'md'].fontSize)}>
          {Math.round(value)}
        </div>
        <div className="text-xs text-gray-500 capitalize">
          {status || 'normal'}
        </div>
      </div>
    </CircularProgress>
  )
}