"use client"

import { useState, useCallback } from 'react'
import type { DashboardData } from '@/lib/types'
import { useDashboardParser } from '@/hooks/use-dashboard-parser'

interface DualPaneLayoutProps {
  leftPane: React.ReactNode
  rightPane: React.ReactNode
  onDashboardDataUpdate?: (data: DashboardData | null) => void
}

export function DualPaneLayout({ 
  leftPane, 
  rightPane, 
  onDashboardDataUpdate 
}: DualPaneLayoutProps) {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const { parseAgentResponse, extractTextContent, parseError } = useDashboardParser()

  const handleAgentResponse = useCallback((response: string) => {
    // Agent 응답에서 대시보드 데이터 파싱
    const parsedData = parseAgentResponse(response)
    
    if (parsedData) {
      setDashboardData(parsedData)
      onDashboardDataUpdate?.(parsedData)
      console.log('대시보드 데이터 업데이트:', parsedData)
    } else {
      // 파싱된 데이터가 없으면 null로 설정
      setDashboardData(null)
      onDashboardDataUpdate?.(null)
    }
  }, [parseAgentResponse, onDashboardDataUpdate])

  return (
    <div className="max-w-screen-2xl mx-auto px-4 py-3 h-full font-['Pretendard']">
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-8 h-full min-h-0 relative">
        {/* Left Column - Dynamic Dashboard */}
        <div className="lg:col-span-6 flex flex-col min-h-0">
          {leftPane}
        </div>

        {/* Vertical Divider */}
        <div className="hidden lg:block absolute left-[calc(60%)] top-0 bottom-0 w-px bg-gray-200"></div>

        {/* Right Column - Agent Chat */}
        <div className="lg:col-span-4 flex flex-col h-full min-h-0">
          {rightPane}
        </div>
      </div>
    </div>
  )
}

// 컨텍스트를 사용한 대시보드 데이터 공유를 위한 Provider
import { createContext, useContext } from 'react'

interface DashboardContextType {
  dashboardData: DashboardData | null
  updateDashboard: (data: DashboardData | null) => void
  parseError: string | null
}

const DashboardContext = createContext<DashboardContextType | null>(null)

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const { parseError } = useDashboardParser()

  const updateDashboard = useCallback((data: DashboardData | null) => {
    setDashboardData(data)
  }, [])

  return (
    <DashboardContext.Provider value={{ 
      dashboardData, 
      updateDashboard, 
      parseError 
    }}>
      {children}
    </DashboardContext.Provider>
  )
}

export function useDashboard() {
  const context = useContext(DashboardContext)
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider')
  }
  return context
}