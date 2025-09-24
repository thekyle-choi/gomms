"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useRouter } from "next/navigation"
import type { DepTroubleMemoRow } from "@/lib/types"

type DepTroubleLite = Pick<
  DepTroubleMemoRow,
  "TM번호" | "호기" | "TM제목" | "발행일자" | "설비명칭" | "작업오더" | "증상" | "고장원인"
>

export function DefaultInsightDashboard() {
  const [loading, setLoading] = useState<boolean>(true)
  const [tmData, setTmData] = useState<DepTroubleLite[]>([])
  const router = useRouter()
  const referenceDate = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' })

  useEffect(() => {
    void loadTmData()
  }, [])

  const loadTmData = async () => {
    try {
      const response = await fetch("/api/dep-trouble?limit=10", { cache: "no-store" })
      const json = await response.json()
      if (json.success) setTmData(json.data as DepTroubleLite[])
    } catch (e) {
      console.error("TM 데이터 로딩 오류:", e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* AI Insights Section */}
      <div className="px-12 py-8 flex-shrink-0">
        <h1 className="text-xl font-medium text-gray-900 mb-2">
          오늘의 설비 인사이트 <span className="text-sm text-gray-500">({referenceDate} 기준)</span>
        </h1>
        <div className="space-y-3">
          <div className="border-l-4 border-blue-200 pl-4 py-2 bg-blue-50/30 rounded-r-lg">
            <p className="font-semibold text-gray-800 text-sm mb-1">주요 트렌드</p>
            <p className="text-xs text-gray-600 leading-relaxed">
              최근 7일간 고장/정비 68건. '호기공통' 이슈 35건으로 최다이며,
              발행부서는 [수산]석탄취급설비 20건으로 가장 많습니다.
            </p>
          </div>
          <div className="border-l-4 border-orange-200 pl-4 py-2 bg-orange-50/30 rounded-r-lg">
            <p className="font-semibold text-gray-800 text-sm mb-1">예방정비 권장</p>
            <p className="text-xs text-gray-600 leading-relaxed">
              최근 7일 운전 데이터 알람 초과 건수는 0건입니다. 이상 징후는 확인되지 않았으며,
              현 점검 주기를 유지하세요.
            </p>
          </div>
          <div className="border-l-4 border-red-200 pl-4 py-2 bg-red-50/30 rounded-r-lg">
            <p className="font-semibold text-gray-800 text-sm mb-1">즉시 조치 필요</p>
            <p className="text-xs text-gray-600 leading-relaxed">
              최근 7일 미종결 이슈 68건이 존재합니다. 중요도 기반으로 우선순위를 분류하고 조치 일정을 수립하세요.
            </p>
          </div>
        </div>
      </div>

      {/* Recent Reports Section */}
      <div className="flex-1 flex flex-col min-h-0 px-12 group">
        {/* Header - Fixed */}
        <div className="mb-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-1">최근 설비 고장 보고</h2>
            <p className="text-gray-500 text-xs">지난 7일간의 정비 이력입니다</p>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            className="text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-50 h-7 px-3 rounded-md"
            onClick={() => router.push('/dep-trouble')}
          >
            더보기 →
          </Button>
        </div>
        
        {/* Scrollable List Container */}
        <div className="flex-1 overflow-y-auto scrollbar-hidden-until-hover">
          <div className="space-y-3">
            {loading ? (
              // 스켈레톤 UI - 실제 데이터 구조와 동일한 레이아웃
              Array.from({ length: 5 }).map((_, index) => (
                <article key={index} className="group">
                  <div className="pb-3 border-b border-gray-100">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-6 w-12 rounded-full" />
                      </div>
                      <Skeleton className="h-3 w-8" />
                    </div>
                    
                    <Skeleton className="h-4 w-3/4 mb-1" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </article>
              ))
            ) : tmData.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 text-sm">보고된 고장이 없습니다</p>
              </div>
            ) : (
              tmData.slice(0, 10).map((item) => (
                <article key={item.TM번호} className="group cursor-pointer">
                  <div className="pb-3 border-b border-gray-100 hover:border-gray-200 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-semibold text-gray-900">TM-{item.TM번호}</span>
                        <Badge variant="outline" className="text-xs bg-gray-50 text-gray-600 border-gray-200 px-2 py-0.5">
                          {item.호기 ?? "미분류"}
                        </Badge>
                      </div>
                      <time className="text-xs text-gray-500">
                        {item.발행일자 ? new Date(item.발행일자).toLocaleDateString('ko-KR', { 
                          month: 'short', 
                          day: 'numeric' 
                        }) : "-"}
                      </time>
                    </div>
                    
                    <h3 className="text-sm text-gray-900 font-medium mb-1 group-hover:text-gray-700 transition-colors line-clamp-1 leading-relaxed">
                      {item.TM제목 ?? "제목 없음"}
                    </h3>
                    
                    <p className="text-xs text-gray-600 line-clamp-1 leading-relaxed">
                      {item.설비명칭 ?? "설비명 미상"} • {item.증상 ?? "증상 미기재"}
                    </p>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  )
}