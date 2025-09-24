"use client"

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

interface DashboardLoadingProps {
  message?: string
  submessage?: string
  animated?: boolean
  className?: string
}

export function DashboardLoading({
  message = "대시보드를 그리는 중입니다",
  submessage = "데이터를 분석하고 시각화하고 있어요",
  animated = true,
  className
}: DashboardLoadingProps) {
  const [dots, setDots] = useState("")

  // Dots animation - Medium style
  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => {
        if (prev.length >= 3) return ""
        return prev + "."
      })
    }, 600)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className={cn("flex-1 flex flex-col min-h-0", className)}>
      {/* Header */}
      <div className="px-12 py-8 flex-shrink-0">
        <h1 className="text-xl font-normal text-gray-900 mb-2">
          설비 인사이트
        </h1>
        <p className="text-sm text-gray-500 font-normal">
          AI가 데이터를 분석하고 있습니다
        </p>
      </div>

      {/* Loading Content - Medium Style */}
      <div className="flex-1 flex items-center justify-center px-12 pb-8">
        <div className="text-center max-w-sm">
          {/* GOMMS Character */}
          <div className="mb-8">
            <div className="flex items-center justify-center mb-6">
              <Image
                src="/gomms_loading.png"
                alt="GOMMS 로딩"
                width={160}
                height={160}
                className={cn(
                  "opacity-80",
                  animated && "animate-pulse"
                )}
                style={{ animationDuration: '2s' }}
                priority
              />
            </div>
          </div>

          {/* Loading Text - Minimal */}
          <div className="space-y-3">
            <h3 className="text-base font-normal text-gray-700">
              {message}{dots}
            </h3>
            
            <p className="text-sm text-gray-500 font-normal leading-relaxed">
              {submessage}
            </p>
          </div>

          {/* Simple Progress Indicator */}
          <div className="mt-8">
            <div className="h-0.5 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gray-600 rounded-full"
                style={{ 
                  width: '100%',
                  animation: 'loading-bar 2s ease-in-out infinite'
                }} 
              />
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes loading-bar {
          0% {
            transform: translateX(-100%);
            opacity: 0;
          }
          50% {
            opacity: 1;
          }
          100% {
            transform: translateX(100%);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  )
}

// Simplified version for smaller spaces - Medium Style
export function DashboardLoadingCompact({
  message = "분석 중",
  className
}: {
  message?: string
  className?: string
}) {
  return (
    <div className={cn("flex items-center justify-center p-8", className)}>
      <div className="text-center space-y-4">
        {/* GOMMS Character - Compact */}
        <div className="flex items-center justify-center">
          <Image
            src="/gomms_loading.png"
            alt="GOMMS 로딩"
            width={100}
            height={100}
            className="opacity-80 animate-pulse"
            style={{ animationDuration: '2s' }}
            priority
          />
        </div>
        
        <p className="text-sm text-gray-600 font-normal">
          {message}
        </p>
        
        {/* Minimal progress line */}
        <div className="w-16 h-0.5 bg-gray-200 rounded-full mx-auto overflow-hidden">
          <div 
            className="h-full bg-gray-500 rounded-full"
            style={{ 
              width: '100%',
              animation: 'loading-bar 2s ease-in-out infinite'
            }} 
          />
        </div>
      </div>
    </div>
  )
}