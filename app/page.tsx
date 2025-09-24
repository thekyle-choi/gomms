"use client"

import { AppLayout } from "@/components/layout/app-layout"
import { useState } from "react"
import { DashboardProvider } from "@/components/layout/dual-pane-layout"
import { DynamicDashboard } from "@/components/dashboard/dynamic-dashboard"
import { GommsAgentChat } from "@/components/agent/gomms-agent-chat"
import type { ParsedDashboardData } from "@/hooks/use-dashboard-parser"

export default function HomePage(): JSX.Element {
  const [dashboardData, setDashboardData] = useState<ParsedDashboardData | null>(null)
  const [isDashboardLoading, setIsDashboardLoading] = useState(false)

  const handleDashboardDataUpdate = (data: ParsedDashboardData | null) => {
    setDashboardData(data)
  }

  const handleDashboardLoadingChange = (isLoading: boolean) => {
    setIsDashboardLoading(isLoading)
  }

  return (
    <AppLayout>
      <DashboardProvider>
        <div className="max-w-screen-2xl mx-auto px-4 py-3 h-full font-['Pretendard']">
          <div className="grid grid-cols-1 lg:grid-cols-10 gap-8 h-full min-h-0 relative">
            {/* Left Column - Dynamic Dashboard */}
            <div className="lg:col-span-6 flex flex-col min-h-0">
              <DynamicDashboard 
                data={dashboardData} 
                defaultInsights={true} 
                isLoading={isDashboardLoading}
              />
            </div>

            {/* Vertical Divider */}
            <div className="hidden lg:block absolute left-[calc(60%)] top-0 bottom-0 w-px bg-gray-200"></div>

            {/* Right Column - GOMMS Agent */}
            <div className="lg:col-span-4 flex flex-col h-full min-h-0">
              <GommsAgentChat 
                onDashboardDataUpdate={handleDashboardDataUpdate}
                onDashboardLoadingChange={handleDashboardLoadingChange}
              />
            </div>
          </div>
        </div>
      </DashboardProvider>
    </AppLayout>
  )
}