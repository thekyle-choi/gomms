"use client"

import Link from "next/link"
import { NotificationSystem } from "@/components/notifications/notification-system"

export function Header() {
  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow duration-200">
              <span className="text-white font-bold text-xl">G</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-semibold text-gray-900">GOMMS</h1>
              <p className="text-xs text-gray-500 -mt-0.5">설비 통합 관리 플랫폼</p>
            </div>
          </Link>

          {/* Right Menu */}
          <div className="flex items-center space-x-3">
            {/* Notifications */}
            <NotificationSystem />
          </div>
        </div>
      </div>
    </header>
  )
}
