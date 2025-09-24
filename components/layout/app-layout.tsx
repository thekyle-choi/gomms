"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Home, Calendar, Clock, Wrench, Activity, Bug, Menu } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { searchCache } from "@/lib/search-cache"

interface AppLayoutProps {
  children: React.ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [recentSearches, setRecentSearches] = useState<any[]>([])

  // 홈에서 로고 클릭 시 강제 새로고침
  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/") {
      e.preventDefault()
      window.location.reload()
    }
  }

  useEffect(() => {
    const loadRecentSearches = () => {
      const searches = searchCache.getRecentSearches()
      setRecentSearches(searches)
    }

    loadRecentSearches()

    const interval = setInterval(loadRecentSearches, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleSearchHistoryClick = (searchItem: any) => {
    if (searchItem.result.record_result) {
      sessionStorage.setItem(
        "misoResult",
        JSON.stringify({
          query: searchItem.query,
          result: { record_result: searchItem.result.record_result },
        }),
      )
      router.push(`/failure-maintenance?from=search&sid=${encodeURIComponent(searchItem.id)}`)
    } else if (searchItem.result.pims_result) {
      sessionStorage.setItem(
        "misoResult",
        JSON.stringify({
          query: searchItem.query,
          result: { pims_result: searchItem.result.pims_result },
        }),
      )
      router.push(`/operation-history?from=search&sid=${encodeURIComponent(searchItem.id)}`)
    }
  }

  const navigation = [
    { name: "Home", href: "/", icon: Home },
    { name: "설비 고장 조회", href: "/dep-trouble", icon: Bug },
    {
      name: "정비이력 관리",
      href: "/failure-maintenance",
      icon: Wrench,
      onClick: () => {
        const testData = {
          title: "7월 설비 정비이력 분석",
          records: [
            {
              unit: "#1호기",
              task_name: "1호기 보일러 Pulverizer #A HPU Tank IA PRV 점검",
              department: "계측제어팀",
              date: "2025-07-02",
              equipment: "유압장치(HPU)",
              work_content: "HPU Tank IA PRV 점검 및 교체",
              cause: "정기점검",
            },
            {
              unit: "#1호기",
              task_name: "1호기 보일러 미분기 #E HPU Oil Leak 수리",
              department: "발전설비팀",
              date: "2025-07-05",
              equipment: "미분기",
              work_content: "HPU Low Pressure Circulation Supply Line 연결부 Oil Leak 수리",
              cause: "누설 (Leakage)",
            },
            {
              unit: "#2호기",
              task_name: "2호기 터빈 베어링 진동 점검",
              department: "터빈팀",
              date: "2025-07-10",
              equipment: "터빈 베어링",
              work_content: "베어링 진동값 측정 및 윤활유 교체",
              cause: "진동 이상",
            },
            {
              unit: "#1호기",
              task_name: "1호기 급수펌프 임펠러 교체",
              department: "보조기계팀",
              date: "2025-07-15",
              equipment: "급수펌프",
              work_content: "임펠러 마모로 인한 교체 작업",
              cause: "마모",
            },
            {
              unit: "#2호기",
              task_name: "2호기 발전기 냉각수 계통 점검",
              department: "전기팀",
              date: "2025-07-18",
              equipment: "발전기",
              work_content: "냉각수 계통 누수 점검 및 보수",
              cause: "누설 (Leakage)",
            },
            {
              unit: "#1호기",
              task_name: "1호기 보일러 급수가열기 튜브 점검",
              department: "발전설비팀",
              date: "2025-07-22",
              equipment: "급수가열기",
              work_content: "튜브 누설 점검 및 플러깅 작업",
              cause: "튜브 손상",
            },
            {
              unit: "#2호기",
              task_name: "2호기 복수펌프 베어링 교체",
              department: "보조기계팀",
              date: "2025-07-25",
              equipment: "복수펌프",
              work_content: "베어링 마모로 인한 교체",
              cause: "마모",
            },
            {
              unit: "#1호기",
              task_name: "1호기 터빈 증기 조절밸브 점검",
              department: "터빈팀",
              date: "2025-07-28",
              equipment: "터빈",
              work_content: "증기 조절밸브 작동 점검 및 조정",
              cause: "정기점검",
            },
            {
              unit: "#2호기",
              task_name: "2호기 보일러 과열기 튜브 보수",
              department: "발전설비팀",
              date: "2025-07-30",
              equipment: "과열기",
              work_content: "과열기 튜브 균열 보수 작업",
              cause: "균열",
            },
          ],
          stats: {
            by_unit: [
              { unit: "#1호기", count: 5, ratio_pct: 55.6 },
              { unit: "#2호기", count: 4, ratio_pct: 44.4 },
              { unit: "합계", count: 9, ratio_pct: 100.0 },
            ],
            by_department: [
              { department: "발전설비팀", count: 3, ratio_pct: 33.3 },
              { department: "보조기계팀", count: 2, ratio_pct: 22.2 },
              { department: "터빈팀", count: 2, ratio_pct: 22.2 },
              { department: "계측제어팀", count: 1, ratio_pct: 11.1 },
              { department: "전기팀", count: 1, ratio_pct: 11.1 },
              { department: "합계", count: 9, ratio_pct: 100.0 },
            ],
            by_equipment: [
              { equipment: "보일러", count: 3, ratio_pct: 33.3 },
              { equipment: "터빈", count: 2, ratio_pct: 22.2 },
              { equipment: "펌프류", count: 2, ratio_pct: 22.2 },
              { equipment: "발전기", count: 1, ratio_pct: 11.1 },
              { equipment: "기타", count: 1, ratio_pct: 11.1 },
              { equipment: "합계", count: 9, ratio_pct: 100.0 },
            ],
            by_cause: [
              { cause: "누설 (Leakage)", count: 2, ratio_pct: 22.2 },
              { cause: "마모", count: 2, ratio_pct: 22.2 },
              { cause: "정기점검", count: 2, ratio_pct: 22.2 },
              { cause: "진동 이상", count: 1, ratio_pct: 11.1 },
              { cause: "튜브 손상", count: 1, ratio_pct: 11.1 },
              { cause: "균열", count: 1, ratio_pct: 11.1 },
              { cause: "합계", count: 9, ratio_pct: 100.0 },
            ],
          },
        }

        sessionStorage.setItem(
          "misoResult",
          JSON.stringify({
            query: "7월 정비이력 관리 샘플 데이터",
            result: {
              record_result: JSON.stringify(testData),
            },
          }),
        )

        router.push("/failure-maintenance?from=search")
      },
    },
    {
      name: "운전이력 관리",
      href: "/operation-history",
      icon: Activity,
      onClick: () => {
        const testPimsData = {
          full_table: [
            {
              equipment: "No.7 GEN. SHAFT VIBRATION (X)",
              value: 0.089,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-01",
            },
            {
              equipment: "No.8 GEN. SHAFT VIBRATION (X)",
              value: 0.095,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-01",
            },
            {
              equipment: "No.7 GEN. SHAFT VIBRATION (X)",
              value: 0.112,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-05",
            },
            {
              equipment: "No.8 GEN. SHAFT VIBRATION (X)",
              value: 0.108,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-05",
            },
            {
              equipment: "No.7 GEN. SHAFT VIBRATION (X)",
              value: 0.148,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-10",
            },
            {
              equipment: "No.8 GEN. SHAFT VIBRATION (X)",
              value: 0.136,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-10",
            },
            {
              equipment: "No.7 GEN. SHAFT VIBRATION (X)",
              value: 0.134,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-15",
            },
            {
              equipment: "No.8 GEN. SHAFT VIBRATION (X)",
              value: 0.142,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-15",
            },
            {
              equipment: "No.7 GEN. SHAFT VIBRATION (X)",
              value: 0.156,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-20",
            },
            {
              equipment: "No.8 GEN. SHAFT VIBRATION (X)",
              value: 0.163,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-20",
            },
            {
              equipment: "No.7 GEN. SHAFT VIBRATION (X)",
              value: 0.129,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-25",
            },
            {
              equipment: "No.8 GEN. SHAFT VIBRATION (X)",
              value: 0.138,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-25",
            },
            {
              equipment: "No.7 GEN. SHAFT VIBRATION (X)",
              value: 0.145,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-31",
            },
            {
              equipment: "No.8 GEN. SHAFT VIBRATION (X)",
              value: 0.152,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-31",
            },
          ],
          exceeded_table: [
            {
              equipment: "No.7 GEN. SHAFT VIBRATION (X)",
              value: 0.148,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-10",
            },
            {
              equipment: "No.8 GEN. SHAFT VIBRATION (X)",
              value: 0.136,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-10",
            },
            {
              equipment: "No.7 GEN. SHAFT VIBRATION (X)",
              value: 0.134,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-15",
            },
            {
              equipment: "No.8 GEN. SHAFT VIBRATION (X)",
              value: 0.142,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-15",
            },
            {
              equipment: "No.7 GEN. SHAFT VIBRATION (X)",
              value: 0.156,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-20",
            },
            {
              equipment: "No.8 GEN. SHAFT VIBRATION (X)",
              value: 0.163,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-20",
            },
            {
              equipment: "No.7 GEN. SHAFT VIBRATION (X)",
              value: 0.129,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-25",
            },
            {
              equipment: "No.8 GEN. SHAFT VIBRATION (X)",
              value: 0.138,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-25",
            },
            {
              equipment: "No.7 GEN. SHAFT VIBRATION (X)",
              value: 0.145,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-31",
            },
            {
              equipment: "No.8 GEN. SHAFT VIBRATION (X)",
              value: 0.152,
              alarm: 0.125,
              unit: "mm",
              date: "2025-07-31",
            },
          ],
        }

        sessionStorage.setItem(
          "misoResult",
          JSON.stringify({
            query: "7월 운전이력 관리 샘플 데이터",
            result: {
              pims_result: JSON.stringify(testPimsData),
            },
          }),
        )

        router.push("/operation-history?from=search")
      },
    },
    { name: "계획예방정비", href: "/preventive-maintenance", icon: Calendar },
  ]

  return (
    <div className="h-screen bg-white flex flex-col overflow-hidden">
      {/* Header */}
      <header className="border-b border-gray-100 sticky top-0 z-50 bg-white/95 backdrop-blur-md">
        <div className="max-w-screen-2xl mx-auto px-12">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" onClick={handleLogoClick} className="flex items-center space-x-3 group" aria-label="Go to home">
              <div className="w-8 h-8 flex items-center justify-center transition-all duration-200">
                <Image src="/logo.png" alt="GOMMS Logo" width={32} height={32} className="rounded object-contain" />
              </div>
              <div>
                <h1 className="text-lg font-light text-gray-900">GOMMS</h1>
              </div>
              <span className="text-gray-300">|</span>
              <div className="h-5 flex items-center">
                <Image src="/dep_log.png" alt="DEP Logo" width={96} height={20} className="object-contain" />
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                const Icon = item.icon

                return (
                  <div key={item.name}>
                    {item.onClick ? (
                      <button
                        onClick={item.onClick}
                        className={`flex items-center space-x-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                          isActive
                            ? "text-gray-900 bg-gray-100"
                            : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.name}</span>
                      </button>
                    ) : (
                      <Link
                        href={item.href}
                        className={`flex items-center space-x-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                          isActive
                            ? "text-gray-900 bg-gray-100"
                            : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.name}</span>
                      </Link>
                    )}
                  </div>
                )
              })}
            </nav>

            {/* Mobile Navigation */}
            <div className="md:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
                    <Menu className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {navigation.map((item) => {
                    const Icon = item.icon
                    return (
                      <DropdownMenuItem
                        key={item.name}
                        onClick={item.onClick || (() => router.push(item.href))}
                        className="cursor-pointer"
                      >
                        <Icon className="mr-2 h-4 w-4" />
                        {item.name}
                      </DropdownMenuItem>
                    )
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">{children}</main>
    </div>
  )
}
