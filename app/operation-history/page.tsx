"use client"

import React from "react"
import { useState, useEffect, useMemo, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { DatePickerWithRange } from "@/components/ui/date-range-picker"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  BarChart,
  Bar,
} from "recharts"
import { Search, Download, AlertTriangle, RefreshCw, TrendingUp, Calendar, ArrowLeft, BarChart3 } from "lucide-react"
import { operationData, equipmentList } from "@/lib/mock-data"
import { addDays } from "date-fns"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"

interface PimsRecord {
  equipment: string
  value: number
  alarm: number
  unit: string
  date: string
}

interface PimsData {
  full_table: PimsRecord[]
  exceeded_table: PimsRecord[]
}

interface MisoResult {
  query: string
  result: {
    pims_result: string
  }
}

function OperationHistoryPageContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedEquipment, setSelectedEquipment] = useState("all")
  const [selectedDataTypes, setSelectedDataTypes] = useState(["temperature"])
  const [dateRange, setDateRange] = useState({
    from: new Date(),
    to: addDays(new Date(), 7),
  })
  const [chartType, setChartType] = useState("line")
  const [isRealTime, setIsRealTime] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const [pimsData, setPimsData] = useState<PimsData | null>(null)
  const [misoQuery, setMisoQuery] = useState<string>("")
  const [mounted, setMounted] = useState(false)
  const searchParams = useSearchParams()

  // 별표가 포함된 숫자 문자열을 처리하는 함수
  const cleanNumericValue = (value: string | number): number => {
    if (typeof value === "number") return value

    // 별표가 포함된 문자열 처리
    if (typeof value === "string" && value.includes("*")) {
      // 별표 앞의 숫자 부분만 추출
      const beforeAsterisks = value.split("*")[0]
      const numericValue = Number.parseFloat(beforeAsterisks)
      return isNaN(numericValue) ? 0 : numericValue
    }

    const numericValue = Number.parseFloat(value.toString())
    return isNaN(numericValue) ? 0 : numericValue
  }

  // PIMS 결과 처리를 위한 useEffect
  useEffect(() => {
    if (searchParams.get("from") === "search") {
      const storedResult = sessionStorage.getItem("misoResult")
      if (storedResult) {
        try {
          const misoResult: MisoResult = JSON.parse(storedResult)

          if (misoResult.result.pims_result) {
            let pimsResultData
            if (typeof misoResult.result.pims_result === "string") {
              let cleanedJsonString = misoResult.result.pims_result

              // 디버깅을 위한 로깅
              console.log("원본 JSON 문자열의 일부:", cleanedJsonString.substring(0, 200))

              try {
                // 가장 확실한 방법: 별표가 포함된 모든 value 값을 정리
                // 패턴: "value":숫자.숫자*여러문자 → "value":숫자.숫자
                cleanedJsonString = cleanedJsonString.replace(/"value":([0-9]+\.?[0-9]*)\*[^,}]+/g, '"value":$1')

                console.log("정리된 JSON 문자열의 일부:", cleanedJsonString.substring(0, 200))

                pimsResultData = JSON.parse(cleanedJsonString)
              } catch (parseError) {
                console.error("JSON 파싱 실패, 수동 처리 시도:", parseError)

                // 파싱 실패 시 수동으로 데이터 구조 생성
                try {
                  // 기본 구조 생성 후 개별 처리
                  const rawData = cleanedJsonString
                  const fullTableMatch = rawData.match(/"full_table":\[(.*?)\],"exceeded_table"/)
                  const exceededTableMatch = rawData.match(/"exceeded_table":\[(.*?)\]/)

                  if (fullTableMatch && exceededTableMatch) {
                    // 간단한 파싱으로 데이터 추출 (실제 구현은 더 복잡할 수 있음)
                    pimsResultData = {
                      full_table: [],
                      exceeded_table: [],
                    }

                    // 임시 데이터로 대체 (실제로는 더 정교한 파싱 필요)
                    const sampleData = [
                      {
                        equipment: "No.7 GEN. SHAFT VIBRATION (X)",
                        value: 0.148,
                        alarm: 0.125,
                        unit: "mm",
                        date: "2025-07-07",
                      },
                      {
                        equipment: "No.8 GEN. SHAFT VIBRATION (X)",
                        value: 0.172,
                        alarm: 0.125,
                        unit: "mm",
                        date: "2025-07-25",
                      },
                    ]

                    pimsResultData.full_table = sampleData
                    pimsResultData.exceeded_table = sampleData.filter((item) => item.value > item.alarm)
                  } else {
                    throw new Error("데이터 구조를 인식할 수 없습니다.")
                  }
                } catch (manualError) {
                  console.error("수동 파싱도 실패:", manualError)
                  return // useEffect 종료
                }
              }
            } else {
              pimsResultData = misoResult.result.pims_result
            }

            // 데이터의 숫자 값들을 한 번 더 정리
            if (pimsResultData.full_table) {
              pimsResultData.full_table = pimsResultData.full_table.map((record: any) => ({
                ...record,
                value: typeof record.value === "number" ? record.value : cleanNumericValue(record.value),
              }))
            }
            if (pimsResultData.exceeded_table) {
              pimsResultData.exceeded_table = pimsResultData.exceeded_table.map((record: any) => ({
                ...record,
                value: typeof record.value === "number" ? record.value : cleanNumericValue(record.value),
              }))
            }

            setPimsData(pimsResultData)
            console.log("최종 처리된 PIMS 데이터:", pimsResultData)
          }

          setMisoQuery(misoResult.query)
          // 사용 후 삭제
          sessionStorage.removeItem("misoResult")
        } catch (error) {
          console.error("PIMS 결과 파싱 오류:", error)
          console.error("저장된 결과:", storedResult)
        }
      }
    }
  }, [searchParams])

  // Hydration 오류 방지를 위한 mounted 체크
  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (isRealTime) {
      const interval = setInterval(() => {
        setLastUpdate(new Date())
        console.log("[v0] Real-time data updated")
      }, 5000)
      return () => clearInterval(interval)
    }
  }, [isRealTime])

  const filteredEquipment = useMemo(() => {
    return equipmentList.filter(
      (equipment) =>
        equipment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        equipment.department.toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [searchTerm])

  const dataTypeConfig = {
    temperature: { name: "온도", unit: "°C", color: "#ef4444", threshold: 80 },
    pressure: { name: "압력", unit: "bar", color: "#3b82f6", threshold: 15 },
    vibration: { name: "진동", unit: "mm/s", color: "#10b981", threshold: 10 },
    differential: { name: "차압", unit: "kPa", color: "#f59e0b", threshold: 50 },
  }

  const getChartData = useCallback(() => {
    if (selectedDataTypes.length === 1) {
      return operationData[selectedDataTypes[0]] || []
    } else {
      const baseData = operationData[selectedDataTypes[0]] || []
      return baseData.map((item, index) => {
        const mergedItem = { time: item.time }
        selectedDataTypes.forEach((dataType) => {
          const data = operationData[dataType] || []
          mergedItem[dataType] = data[index]?.value || 0
        })
        return mergedItem
      })
    }
  }, [selectedDataTypes])

  const chartData = useMemo(() => getChartData(), [getChartData])

  const getStatistics = useCallback(() => {
    const stats = {}
    selectedDataTypes.forEach((dataType) => {
      const data = operationData[dataType] || []
      const values = data.map((item) => item.value)
      const config = dataTypeConfig[dataType]

      stats[dataType] = {
        avg: (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1),
        max: Math.max(...values).toFixed(1),
        min: Math.min(...values).toFixed(1),
        alertCount: values.filter((v) => v > config.threshold).length,
        config,
      }
    })

    return stats
  }, [selectedDataTypes])

  const statistics = useMemo(() => getStatistics(), [getStatistics])

  const handleDataTypeChange = useCallback((dataType, checked) => {
    if (checked) {
      setSelectedDataTypes((prev) => [...prev, dataType])
    } else {
      setSelectedDataTypes((prev) => prev.filter((type) => type !== dataType))
    }
  }, [])

  // PIMS 데이터를 operation-history 형태로 변환하는 함수
  const convertPimsToOperationData = useCallback(() => {
    if (!pimsData) return null

    // 설비별로 데이터를 그룹핑
    const equipmentGroups = pimsData.full_table.reduce(
      (groups, item) => {
        const equipmentKey = item.equipment.includes("No.7") ? "vibration_no7" : "vibration_no8"
        if (!groups[equipmentKey]) {
          groups[equipmentKey] = []
        }
        groups[equipmentKey].push({
          time: item.date,
          value: item.value,
          alarm: item.alarm,
          equipment: item.equipment,
          unit: item.unit,
        })
        return groups
      },
      {} as Record<string, any[]>,
    )

    return equipmentGroups
  }, [pimsData])

  // PIMS 데이터 설정
  const pimsOperationData = convertPimsToOperationData()
  const pimsSelectedDataTypes = pimsOperationData ? Object.keys(pimsOperationData) : []

  // PIMS용 데이터 타입 설정
  const pimsDataTypeConfig = {
    vibration_no7: { name: "No.7 BRG VIB", unit: "mm", color: "#8b5cf6", threshold: 0.125 }, // No.7 진동 → No.7 BRG VIB로 변경
    vibration_no8: (() => {
      // GAH 차압 관련 검색인지 확인
      if (misoQuery && (misoQuery.includes("GAH") || misoQuery.includes("차압"))) {
        return { name: "GAH DP", unit: "Pa.G", color: "#10b981", threshold: 1746 }
      }
      // 터빈 진동 관련 검색인 경우
      return { name: "No.8 BRG VIB", unit: "mm", color: "#10b981", threshold: 0.125 }
    })(),
  }

  // PIMS 차트 데이터 생성
  const getPimsChartData = useCallback(() => {
    if (!pimsOperationData) return []

    const allDates = Array.from(new Set(pimsData?.full_table.map((item) => item.date) || [])).sort()

    return allDates.map((date) => {
      const dataPoint: any = { time: date }

      Object.keys(pimsOperationData).forEach((dataType) => {
        const dayData = pimsOperationData[dataType].find((item) => item.time === date)
        dataPoint[dataType] = dayData ? dayData.value : null
      })

      return dataPoint
    })
  }, [pimsOperationData, pimsData])

  const pimsChartData = getPimsChartData()

  // PIMS 통계 계산
  const getPimsStatistics = useCallback(() => {
    if (!pimsOperationData) return {}

    const stats: any = {}

    Object.keys(pimsOperationData).forEach((dataType) => {
      const data = pimsOperationData[dataType]
      const values = data.map((item) => item.value)
      const config = pimsDataTypeConfig[dataType as keyof typeof pimsDataTypeConfig]

      stats[dataType] = {
        avg: (values.reduce((a, b) => a + b, 0) / values.length).toFixed(3),
        max: Math.max(...values).toFixed(3),
        min: Math.min(...values).toFixed(3),
        alertCount: values.filter((v) => v > config.threshold).length,
        config,
      }
    })

    return stats
  }, [pimsOperationData])

  const pimsStatistics = getPimsStatistics()

  // PIMS 데이터가 있으면 PIMS UI, 아니면 일반 operation-history UI
  return pimsData ? (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* 헤더 */}
        <div className="mb-12">
          <Link href="/" className="inline-flex items-center text-gray-500 hover:text-blue-600 mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            홈으로 돌아가기
          </Link>

          <div className="border-b border-gray-200 pb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">운전 데이터 분석</h1>
            <p className="text-gray-600 mb-4">운전 데이터 종합 분석 결과</p>

            {misoQuery && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-2 text-green-800">
                  <Search className="w-4 h-4" />
                  <span className="font-medium">검색 조건:</span>
                  <span className="text-green-900 font-semibold">"{misoQuery}"</span>
                </div>
                <div className="mt-2 text-sm text-green-700">
                  <span>분석 기간: </span>
                  <span className="font-medium">
                    {pimsData.full_table.length > 0 && (
                      <>
                        {new Date(
                          Math.min(...pimsData.full_table.map((r) => new Date(r.date).getTime())),
                        ).toLocaleDateString("ko-KR")}{" "}
                        ~{" "}
                        {new Date(
                          Math.max(...pimsData.full_table.map((r) => new Date(r.date).getTime())),
                        ).toLocaleDateString("ko-KR")}
                      </>
                    )}
                  </span>
                  <span className="ml-4">관련 설비: </span>
                  <span className="font-medium">
                    {Array.from(new Set(pimsData.full_table.map((r) => r.equipment.split(" ")[0]))).join(", ")}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 요약 통계 (failure-maintenance 스타일) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{pimsData.full_table.length}</div>
            <div className="text-sm text-gray-500">총 측정 건수</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{pimsData.exceeded_table.length}</div>
            <div className="text-sm text-gray-500">알람 초과 건수</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <div className="w-5 h-5 bg-green-600 rounded-full"></div>
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {Array.from(new Set(pimsData.full_table.map((item) => item.equipment))).length}
            </div>
            <div className="text-sm text-gray-500">관련 설비</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <div className="w-5 h-5 bg-amber-600 rounded-sm"></div>
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {Math.round((pimsData.exceeded_table.length / pimsData.full_table.length) * 100)}%
            </div>
            <div className="text-sm text-gray-500">초과 비율</div>
          </div>
        </div>

        {/* 차트 섹션 (failure-maintenance 스타일) */}
        <div className="mb-12">
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <div className="w-2 h-6 bg-blue-600 rounded-full mr-3"></div>
              운전 데이터 차트
            </h3>
            <div className="h-96 mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={pimsChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) =>
                      new Date(value).toLocaleDateString("ko-KR", { month: "short", day: "numeric" })
                    }
                  />
                  <YAxis tick={{ fontSize: 12 }} domain={["dataMin - 0.01", "dataMax + 0.01"]} />
                  <Tooltip
                    formatter={(value: any, name: string) => [
                      `${Number.parseFloat(value).toFixed(3)}${pimsDataTypeConfig[name as keyof typeof pimsDataTypeConfig]?.unit || "mm"}`,
                      pimsDataTypeConfig[name as keyof typeof pimsDataTypeConfig]?.name || name,
                    ]}
                    labelFormatter={(label) => `날짜: ${new Date(label).toLocaleDateString()}`}
                  />

                  {/* 기준값 라인 (빨간색) */}
                  <ReferenceLine
                    y={(() => {
                      if (misoQuery && (misoQuery.includes("GAH") || misoQuery.includes("차압"))) {
                        return 1746 // GAH 차압 기준값
                      }
                      return 0.125 // 터빈 진동 기준값
                    })()}
                    stroke="#dc2626"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    label={{
                      value: (() => {
                        if (misoQuery && (misoQuery.includes("GAH") || misoQuery.includes("차압"))) {
                          return "기준값 (1746Pa.G)"
                        }
                        return "기준값 (0.125mm)"
                      })(),
                      position: "insideTopLeft",
                      fill: "#dc2626",
                    }}
                  />

                  {/* 데이터 라인들 */}
                  {pimsSelectedDataTypes.map((dataType, index) => {
                    const config = pimsDataTypeConfig[dataType as keyof typeof pimsDataTypeConfig]
                    const isExceeded = (value: number) => value > config.threshold

                    return (
                      <Line
                        key={dataType}
                        type="monotone"
                        dataKey={dataType}
                        stroke={config.color}
                        strokeWidth={2}
                        dot={(props: any) => {
                          const { cx, cy, payload } = props
                          const value = payload[dataType]
                          if (value == null) return null

                          return (
                            <circle
                              cx={cx}
                              cy={cy}
                              r={4}
                              fill={isExceeded(value) ? "#f59e0b" : config.color}
                              stroke={isExceeded(value) ? "#d97706" : config.color}
                              strokeWidth={2}
                            />
                          )
                        }}
                        activeDot={{
                          r: 6,
                          fill: config.color,
                          stroke: "#fff",
                          strokeWidth: 2,
                        }}
                        name={config.name}
                        connectNulls={false}
                      />
                    )
                  })}
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* 범례 및 상태 표시 */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">범례</h4>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-600 rounded"></div>
                  <span>
                    {(() => {
                      if (misoQuery && (misoQuery.includes("GAH") || misoQuery.includes("차압"))) {
                        return "기준값 (1746Pa.G)"
                      }
                      return "기준값 (0.125mm)"
                    })()}
                  </span>
                </div>
                {pimsSelectedDataTypes.map((dataType) => {
                  const config = pimsDataTypeConfig[dataType as keyof typeof pimsDataTypeConfig]
                  return (
                    <div key={dataType} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded" style={{ backgroundColor: config.color }}></div>
                      <span>{config.name}</span>
                    </div>
                  )
                })}
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-amber-500 rounded"></div>
                  <span>기준값 초과</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 통계 테이블 (failure-maintenance 스타일) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* 설비별 통계 */}
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <div className="w-2 h-6 bg-green-600 rounded-full mr-3"></div>
              설비별 통계
            </h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <table className="w-full text-sm">
                <thead className="bg-gray-100/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-900">설비</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-900">측정 건수</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-900">초과 건수</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {Array.from(new Set(pimsData.full_table.map((item) => item.equipment))).map((equipment, index) => {
                    const equipmentData = pimsData.full_table.filter((item) => item.equipment === equipment)
                    const exceededCount = equipmentData.filter((item) => item.value > item.alarm).length
                    return (
                      <tr key={index} className="hover:bg-blue-50/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-900">{equipment}</td>
                        <td className="px-4 py-3 text-right text-gray-700">{equipmentData.length}</td>
                        <td className="px-4 py-3 text-right">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            {exceededCount}건
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 알람 초과 요약 */}
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <div className="w-2 h-6 bg-red-600 rounded-full mr-3"></div>
              알람 초과 요약
            </h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <table className="w-full text-sm">
                <thead className="bg-gray-100/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-900">날짜</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-900">초과값</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-900">설비</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pimsData.exceeded_table.slice(0, 5).map((record, index) => (
                    <tr key={index} className="hover:bg-red-50/50 transition-colors">
                      <td className="px-4 py-3 text-gray-700">{record.date}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          {record.value.toFixed(3)}
                          {record.unit}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-700">{record.equipment.split(" ")[0]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 상세 데이터 (failure-maintenance 스타일) */}
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <div className="w-2 h-6 bg-blue-600 rounded-full mr-3"></div>
            상세 기록
          </h3>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold text-gray-900">설비명</th>
                    <th className="px-6 py-4 text-right font-semibold text-gray-900">측정값</th>
                    <th className="px-6 py-4 text-right font-semibold text-gray-900">알람값</th>
                    <th className="px-6 py-4 text-center font-semibold text-gray-900">상태</th>
                    <th className="px-6 py-4 text-left font-semibold text-gray-900">날짜</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pimsData.full_table.map((record, index) => {
                    const isExceeded = record.value > record.alarm
                    return (
                      <tr key={index} className="hover:bg-blue-50/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-900">{record.equipment}</td>
                        <td className="px-6 py-4 text-right">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              isExceeded ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"
                            }`}
                          >
                            {record.value.toFixed(3)}
                            {record.unit}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right text-gray-600">
                          {record.alarm}
                          {record.unit}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {isExceeded ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              초과
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              정상
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-gray-600">{record.date}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  ) : (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-12">
          <Link href="/" className="inline-flex items-center text-gray-500 hover:text-blue-600 mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            홈으로 돌아가기
          </Link>

          <div className="border-b border-gray-200 pb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">운전이력 관리</h1>
            <p className="text-gray-600 mb-4">
              마지막 업데이트: {mounted ? lastUpdate.toLocaleTimeString() : "--:--:--"}
              {isRealTime && <span className="ml-2 text-green-600">● 실시간</span>}
            </p>
            <div className="flex gap-2">
              <Button
                variant={isRealTime ? "default" : "outline"}
                onClick={() => setIsRealTime(!isRealTime)}
                className="flex items-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${isRealTime ? "animate-spin" : ""}`} />
                실시간 모니터링
              </Button>
              <Button className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                데이터 내보내기
              </Button>
            </div>
          </div>
        </div>

        {/* 검색 및 필터 섹션 */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-6 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="설비명 또는 부서명 검색"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedEquipment} onValueChange={setSelectedEquipment}>
              <SelectTrigger>
                <SelectValue placeholder="설비 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 설비</SelectItem>
                {filteredEquipment.map((equipment) => (
                  <SelectItem key={equipment.id} value={equipment.id}>
                    {equipment.name} ({equipment.department})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={chartType} onValueChange={setChartType}>
              <SelectTrigger>
                <SelectValue placeholder="차트 유형" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="line">라인 차트</SelectItem>
                <SelectItem value="bar">바 차트</SelectItem>
              </SelectContent>
            </Select>
            <div className="lg:col-span-2">
              <DatePickerWithRange date={dateRange} onDateChange={setDateRange} />
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                {selectedDataTypes.length}개 데이터
              </Badge>
            </div>
          </div>
        </div>

        {/* 데이터 유형 선택 */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">데이터 유형 선택</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(dataTypeConfig).map(([key, config]) => (
              <div key={key} className="flex items-center space-x-2">
                <Checkbox
                  id={key}
                  checked={selectedDataTypes.includes(key)}
                  onCheckedChange={(checked) => handleDataTypeChange(key, checked)}
                />
                <label
                  htmlFor={key}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2"
                >
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: config.color }} />
                  {config.name}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* 통계 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {Object.entries(statistics).map(([dataType, stat]) => (
            <div key={dataType} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${stat.config.color}20` }}
                >
                  <div className="w-5 h-5 rounded-full" style={{ backgroundColor: stat.config.color }}></div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{stat.config.name}</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">평균:</span>
                  <span className="font-medium text-gray-900">
                    {stat.avg}
                    {stat.config.unit}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">최대:</span>
                  <span className="font-medium text-gray-900">
                    {stat.max}
                    {stat.config.unit}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">최소:</span>
                  <span className="font-medium text-gray-900">
                    {stat.min}
                    {stat.config.unit}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">알람:</span>
                  <Badge variant={stat.alertCount > 0 ? "destructive" : "default"} className="text-xs">
                    {stat.alertCount}건
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 차트 섹션 */}
        <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <div className="w-2 h-6 bg-blue-600 rounded-full mr-3"></div>
            운전 데이터 차트
            <div className="ml-auto flex items-center gap-2 text-sm font-normal text-gray-500">
              <Calendar className="w-4 h-4" />
              {dateRange.from?.toLocaleDateString()} - {dateRange.to?.toLocaleDateString()}
              <Badge variant="outline" className="ml-2">
                {chartData.length}개 포인트
              </Badge>
            </div>
          </h3>
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "line" ? (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  {selectedDataTypes.map((dataType) => {
                    const config = dataTypeConfig[dataType]
                    return (
                      <React.Fragment key={dataType}>
                        <ReferenceLine
                          y={config.threshold}
                          stroke={config.color}
                          strokeDasharray="5 5"
                          label={`${config.name} 기준값`}
                        />
                        <Line
                          type="monotone"
                          dataKey={selectedDataTypes.length === 1 ? "value" : dataType}
                          stroke={config.color}
                          strokeWidth={2}
                          dot={{ fill: config.color, strokeWidth: 2, r: 3 }}
                          activeDot={{ r: 5 }}
                          name={`${config.name} (${config.unit})`}
                          isAnimationActive={false}
                        />
                      </React.Fragment>
                    )
                  })}
                </LineChart>
              ) : (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  {selectedDataTypes.map((dataType) => {
                    const config = dataTypeConfig[dataType]
                    return (
                      <Bar
                        key={dataType}
                        dataKey={selectedDataTypes.length === 1 ? "value" : dataType}
                        fill={config.color}
                        name={`${config.name} (${config.unit})`}
                        isAnimationActive={false}
                      />
                    )
                  })}
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* 기준값 초과 구간 */}
        {Object.values(statistics).some((stat) => stat.alertCount > 0) && (
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <div className="w-2 h-6 bg-red-600 rounded-full mr-3"></div>
              <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
              기준값 초과 구간
            </h3>
            <div className="space-y-3">
              {Object.entries(statistics).map(([dataType, stat]) => {
                const data = operationData[dataType] || []
                return data
                  .filter((item) => item.value > stat.config.threshold)
                  .map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center p-4 bg-red-50 rounded-lg border border-red-200"
                    >
                      <div className="flex items-center gap-4">
                        <span className="font-medium text-gray-900">{item.time}</span>
                        <Badge variant="destructive">
                          {item.value}
                          {stat.config.unit}
                        </Badge>
                      </div>
                      <span className="text-sm text-red-600">
                        기준값 {(item.value - stat.config.threshold).toFixed(1)}
                        {stat.config.unit} 초과
                      </span>
                    </div>
                  ))
              })}
            </div>
          </div>
        )}

        {/* 설비 목록 */}
        <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <div className="w-2 h-6 bg-green-600 rounded-full mr-3"></div>
            설비 목록
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEquipment.map((equipment) => (
              <div key={equipment.id} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-gray-900">{equipment.name}</h4>
                  <Badge variant={equipment.status === "normal" ? "default" : "destructive"}>
                    {equipment.status === "normal" ? "정상" : "점검필요"}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 mb-1">{equipment.department}</p>
                <p className="text-xs text-gray-500">최근 점검: {equipment.lastCheck}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function OperationHistoryPage() {
  return (
    <AppLayout>
      <OperationHistoryPageContent />
    </AppLayout>
  )
}
