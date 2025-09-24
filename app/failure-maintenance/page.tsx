"use client"

import { AppLayout } from "@/components/layout/app-layout"
import { ArrowLeft, BarChart3, FileText, Search } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Cell, ResponsiveContainer, Tooltip, PieChart, Pie, Legend } from "recharts"

interface MisoRecord {
  tm_title: string
  design_department_issue: string
  issue_department: string
  issue_date: string
  unit: string
  symptom: string
  work_name?: string
  design_department_work?: string
  design_date?: string
  work_order?: string
  work_detail?: string
}

interface StatItem {
  unit?: string
  design_department_work?: string
  issue_department?: string
  equipment?: string
  cause?: string
  count: number
  ratio_pct: number
}

interface MisoStats {
  by_unit: StatItem[]
  by_design_department_work: StatItem[]
  by_issue_department: StatItem[]
  by_equipment: StatItem[]
  by_cause: StatItem[]
}

interface MisoData {
  title: string
  records: MisoRecord[]
  stats: MisoStats
  equipment?: string[]
}

interface MisoResult {
  query: string
  result: {
    record_result: string
  }
}

export default function FailureMaintenancePage() {
  const [misoData, setMisoData] = useState<MisoData | null>(null)
  const [misoQuery, setMisoQuery] = useState<string>("")
  const [activeTab, setActiveTab] = useState<"chart" | "report">("chart")
  const searchParams = useSearchParams()

  useEffect(() => {
    if (searchParams.get("from") === "search") {
      const storedResult = sessionStorage.getItem("misoResult")
      if (storedResult) {
        try {
          const misoResult: MisoResult = JSON.parse(storedResult)

          let recordData
          if (misoResult.result?.record_result) {
            // Legacy format
            if (typeof misoResult.result.record_result === "string") {
              recordData = JSON.parse(misoResult.result.record_result)
            } else {
              recordData = misoResult.result.record_result
            }
          } else if (misoResult.result) {
            // New unified format - data is already parsed in main page
            recordData = misoResult.result
          }

          console.log("[v0] Failure maintenance received data:", recordData)
          setMisoData(recordData)
          setMisoQuery(misoResult.query)
          sessionStorage.removeItem("misoResult")
        } catch (error) {
          console.error("MISO 결과 파싱 오류:", error)
        }
      }
    }
  }, [searchParams])

  const generateChartData = (records: MisoRecord[]) => {
    if (!records || records.length === 0) return null

    // Unit distribution
    const unitCounts = records.reduce(
      (acc, record) => {
        const unit = record.unit || "미분류"
        acc[unit] = (acc[unit] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    const unitData = Object.entries(unitCounts).map(([unit, count]) => ({
      name: unit,
      value: count,
      unit,
      count,
    }))

    // Department distribution (using design_department_work, fallback to issue_department)
    const deptCounts = records.reduce(
      (acc, record) => {
        const dept = record.design_department_work || record.issue_department || "미분류"
        if (dept && dept !== "null") {
          acc[dept] = (acc[dept] || 0) + 1
        }
        return acc
      },
      {} as Record<string, number>,
    )

    const deptData = Object.entries(deptCounts).map(([dept, count]) => ({
      name: dept,
      value: count,
      issue_department: dept,
      count,
    }))

    // Symptom distribution
    const symptomCounts = records.reduce(
      (acc, record) => {
        const symptom = record.symptom || "미분류"
        if (symptom && symptom !== "null") {
          acc[symptom] = (acc[symptom] || 0) + 1
        }
        return acc
      },
      {} as Record<string, number>,
    )

    const symptomData = Object.entries(symptomCounts).map(([symptom, count]) => ({
      name: symptom,
      value: count,
      cause: symptom,
      count,
    }))

    // Equipment distribution - use equipment data from misoData if available
    let equipmentData: { name: string; value: number; equipment: string; count: number }[] = []

    if (misoData?.equipment && Array.isArray(misoData.equipment)) {
      // Use the parsed equipment array from MISO API
      const equipmentCounts = misoData.equipment.reduce(
        (acc, equipment) => {
          const equipmentName = equipment || "미분류"
          acc[equipmentName] = (acc[equipmentName] || 0) + 1
          return acc
        },
        {} as Record<string, number>,
      )

      equipmentData = Object.entries(equipmentCounts).map(([equipment, count]) => ({
        name: equipment,
        value: count,
        equipment,
        count,
      }))
    } else {
      // Fallback to tm_title if equipment data is not available
      const equipmentCounts = records.reduce(
        (acc, record) => {
          const equipment = record.tm_title || "미분류"
          acc[equipment] = (acc[equipment] || 0) + 1
          return acc
        },
        {} as Record<string, number>,
      )

      equipmentData = Object.entries(equipmentCounts).map(([equipment, count]) => ({
        name: equipment,
        value: count,
        equipment,
        count,
      }))
    }

    return {
      unitData,
      deptData,
      symptomData,
      equipmentData,
    }
  }

  const chartData = misoData?.records ? generateChartData(misoData.records) : null

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#84cc16", "#f97316"]

  const getColorForUnit = (unitName: string) => {
    if (!chartData?.unitData) return COLORS[0]
    const index = chartData.unitData.findIndex((item) => item.name === unitName)
    return COLORS[index % COLORS.length]
  }

  const getColorForDept = (deptName: string) => {
    if (!chartData?.deptData) return COLORS[0]
    const index = chartData.deptData.findIndex((item) => item.name === deptName)
    return COLORS[index % COLORS.length]
  }

  const getColorForSymptom = (symptomName: string) => {
    if (!chartData?.symptomData) return COLORS[0]
    const index = chartData.symptomData.findIndex((item) => item.name === symptomName)
    return COLORS[index % COLORS.length]
  }

  const getColorForEquipment = (equipmentName: string) => {
    if (!chartData?.equipmentData) return COLORS[0]
    const index = chartData.equipmentData.findIndex((item) => item.name === equipmentName)
    return COLORS[index % COLORS.length]
  }

  return (
    <AppLayout>
      <div className="min-h-screen bg-gray-50">
        {misoData ? (
          <main className="max-w-7xl mx-auto px-6 py-8">
            <div className="mb-12">
              <Link
                href="/"
                className="inline-flex items-center text-gray-500 hover:text-blue-600 mb-6 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                홈으로 돌아가기
              </Link>

              <div className="border-b border-gray-200 pb-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">설비 고장 및 정비이력 분석</h1>
                <p className="text-gray-600 mb-4">설비 고장 및 정비이력 종합 분석 결과</p>

                {misoQuery && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center gap-2 text-blue-800">
                      <Search className="w-4 h-4" />
                      <span className="font-medium">검색 조건:</span>
                      <span className="text-blue-900 font-semibold">"{misoQuery}"</span>
                    </div>
                    <div className="mt-2 text-sm text-blue-700">
                      <span>분석 기간: </span>
                      <span className="font-medium">
                        {misoData.records.length > 0 && (
                          <>
                            {new Date(
                              Math.min(...misoData.records.map((r) => new Date(r.issue_date).getTime())),
                            ).toLocaleDateString("ko-KR")}{" "}
                            ~{" "}
                            {new Date(
                              Math.max(...misoData.records.map((r) => new Date(r.issue_date).getTime())),
                            ).toLocaleDateString("ko-KR")}
                          </>
                        )}
                      </span>
                      <span className="ml-4">관련 설비: </span>
                      <span className="font-medium">
                        {Array.from(new Set(misoData.records.map((r) => r.unit))).join(", ")}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveTab("chart")}
                    className={`inline-flex items-center px-6 py-3 rounded-lg font-medium transition-all ${
                      activeTab === "chart"
                        ? "bg-blue-600 text-white shadow-lg"
                        : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200"
                    }`}
                  >
                    <BarChart3 className="w-4 h-4 mr-2" />
                    차트 보기
                  </button>
                  <button
                    onClick={() => setActiveTab("report")}
                    className={`inline-flex items-center px-6 py-3 rounded-lg font-medium transition-all ${
                      activeTab === "report"
                        ? "bg-blue-600 text-white shadow-lg"
                        : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200"
                    }`}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    상세 분석 보고서
                  </button>
                </div>
              </div>
            </div>

            {activeTab === "chart" && chartData && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                        <BarChart3 className="w-5 h-5 text-gray-700" />
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{misoData.records.length}</div>
                    <div className="text-sm text-gray-500">총 건수</div>
                  </div>
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <div className="w-5 h-5 bg-blue-600 rounded-full"></div>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{chartData.unitData.length}</div>
                    <div className="text-sm text-gray-500">관련 호기</div>
                  </div>
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <div className="w-5 h-5 bg-green-600 rounded-sm"></div>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{chartData.deptData.length}</div>
                    <div className="text-sm text-gray-500">담당 부서</div>
                  </div>
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                        <div className="w-5 h-5 bg-red-600 rounded-full border-2 border-white"></div>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{chartData.symptomData.length}</div>
                    <div className="text-sm text-gray-500">원인 유형</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                  <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                      <div className="w-2 h-6 bg-blue-600 rounded-full mr-3"></div>
                      호기별 분포 (이슈)
                    </h3>
                    <div className="h-80 mb-6">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={chartData.unitData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={2}
                            label={({ name, percent }) => `${name} (${Math.round((percent || 0) * 100)}%)`}
                          >
                            {chartData.unitData.map((entry) => (
                              <Cell key={entry.name} fill={getColorForUnit(entry.name)} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value, name) => [`${value as number}건`, name as string]} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">호기별 상세 데이터</h4>
                      <div className="space-y-2">
                        {chartData.unitData.map((item, index) => (
                          <div key={index} className="flex justify-between items-center text-sm">
                            <div className="flex items-center">
                              <div
                                className="w-3 h-3 rounded-full mr-2"
                                style={{ backgroundColor: getColorForUnit(item.name) }}
                              ></div>
                              <span className="font-medium text-gray-900">{item.name}</span>
                            </div>
                            <div className="flex items-center">
                              <span className="font-semibold text-gray-900 w-12 text-right">{item.value}건</span>
                              <span className="text-gray-500 ml-2 w-16">
                                ({Math.round((item.value / misoData.records.length) * 100)}%)
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                      <div className="w-2 h-6 bg-green-600 rounded-full mr-3"></div>
                      부서별 분포 (이슈 부서)
                    </h3>
                    <div className="h-80 mb-6">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={chartData.deptData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={2}
                            label={({ name, percent }) => `${name} (${Math.round((percent || 0) * 100)}%)`}
                          >
                            {chartData.deptData.map((entry) => (
                              <Cell key={entry.name} fill={getColorForDept(entry.name)} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value, name) => [`${value as number}건`, name as string]} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">부서별 상세 데이터</h4>
                      <div className="space-y-2">
                        {chartData.deptData.map((item, index) => (
                          <div key={index} className="flex justify-between items-center text-sm">
                            <div className="flex items-center">
                              <div
                                className="w-3 h-3 rounded mr-2"
                                style={{ backgroundColor: getColorForDept(item.name) }}
                              ></div>
                              <span className="font-medium text-gray-900">{item.name}</span>
                            </div>
                            <div className="flex items-center">
                              <span className="font-semibold text-gray-900 w-12 text-right">{item.value}건</span>
                              <span className="text-gray-500 ml-2 w-16">
                                ({Math.round((item.value / misoData.records.length) * 100)}%)
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                      <div className="w-2 h-6 bg-amber-600 rounded-full mr-3"></div>
                      설비별 분포
                    </h3>
                    <div className="h-80 mb-6">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={chartData.equipmentData.slice(0, 8)}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={2}
                            label={({ name, percent }) => `${name} (${Math.round((percent || 0) * 100)}%)`}
                          >
                            {chartData.equipmentData.slice(0, 8).map((entry) => (
                              <Cell key={entry.name} fill={getColorForEquipment(entry.name)} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value, name) => [`${value as number}건`, name as string]} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">설비별 상세 데이터 (상위 8개)</h4>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {chartData.equipmentData.slice(0, 8).map((item, index) => (
                          <div key={index} className="flex justify-between items-center text-sm">
                            <div className="flex items-center">
                              <div
                                className="w-3 h-3 rounded mr-2"
                                style={{ backgroundColor: getColorForEquipment(item.name) }}
                              ></div>
                              <span className="font-medium text-gray-900 truncate max-w-32" title={item.name}>
                                {item.name}
                              </span>
                            </div>
                            <div className="flex items-center">
                              <span className="font-semibold text-gray-900 w-12 text-right">{item.value}건</span>
                              <span className="text-gray-500 ml-2 w-16">
                                ({Math.round((item.value / misoData.records.length) * 100)}%)
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                      <div className="w-2 h-6 bg-red-600 rounded-full mr-3"></div>
                      고장원인별 분포
                    </h3>
                    <div className="h-80 mb-6">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={chartData.symptomData.slice(0, 8)}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={2}
                            label={({ name, percent }) => `${name} (${Math.round((percent || 0) * 100)}%)`}
                          >
                            {chartData.symptomData.slice(0, 8).map((entry) => (
                              <Cell key={entry.name} fill={getColorForSymptom(entry.name)} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value, name) => [`${value as number}건`, name as string]} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">고장원인별 상세 데이터 (상위 8개)</h4>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {chartData.symptomData.slice(0, 8).map((item, index) => (
                          <div key={index} className="flex justify-between items-center text-sm">
                            <div className="flex items-center">
                              <div
                                className="w-3 h-3 rounded mr-2"
                                style={{ backgroundColor: getColorForSymptom(item.name) }}
                              ></div>
                              <span className="font-medium text-gray-900 truncate max-w-32" title={item.name}>
                                {item.name}
                              </span>
                            </div>
                            <div className="flex items-center">
                              <span className="font-semibold text-gray-900 w-12 text-right">{item.value}건</span>
                              <span className="text-gray-500 ml-2 w-16">
                                ({Math.round((item.value / misoData.records.length) * 100)}%)
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === "report" && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                    1. 상세목록
                  </h3>
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-4 text-left font-semibold text-gray-900">호기</th>
                            <th className="px-6 py-4 text-left font-semibold text-gray-900">작업명</th>
                            <th className="px-6 py-4 text-left font-semibold text-gray-900">부서</th>
                            <th className="px-6 py-4 text-left font-semibold text-gray-900">날짜</th>
                            <th className="px-6 py-4 text-left font-semibold text-gray-900">원인</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {misoData.records
                            .sort((a, b) => {
                              // 1. 호기별 정렬 (오름차순)
                              if (a.unit !== b.unit) {
                                return a.unit.localeCompare(b.unit)
                              }
                              // 2. 날짜별 정렬 (오름차순)
                              if (a.issue_date !== b.issue_date) {
                                return new Date(a.issue_date).getTime() - new Date(b.issue_date).getTime()
                              }
                              // 3. 부서별 정렬 (오름차순)
                              return (a.design_department_work || a.issue_department || "").localeCompare(
                                b.design_department_work || b.issue_department || "",
                              )
                            })
                            .map((record, index) => (
                              <tr key={index} className="hover:bg-blue-50/50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    {record.unit}
                                  </span>
                                </td>
                                <td className="px-6 py-4 max-w-md">
                                  <div
                                    className="truncate font-medium text-gray-900"
                                    title={record.work_name || record.tm_title}
                                  >
                                    {record.work_name || record.tm_title}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                    {record.design_department_work || record.issue_department}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-600">{record.issue_date}</td>
                                <td className="px-6 py-4">
                                  {record.symptom ? (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                      {record.symptom}
                                    </span>
                                  ) : (
                                    <span className="text-gray-400">-</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          <tr className="bg-gray-100 border-t-2 border-gray-300">
                            <td className="px-6 py-4 font-bold text-gray-900" colSpan={5}>
                              <div className="flex justify-between items-center">
                                <span>총 합계</span>
                                <span className="text-blue-600">{misoData.records.length}건</span>
                              </div>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                    2. 통계분석 결과
                  </h3>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <div className="w-1.5 h-4 bg-blue-500 rounded-full mr-2"></div>
                        호기별 분석 (이슈)
                      </h4>
                      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-blue-50">
                            <tr>
                              <th className="px-4 py-3 text-left font-semibold text-blue-900">호기</th>
                              <th className="px-4 py-3 text-right font-semibold text-blue-900">건수</th>
                              <th className="px-4 py-3 text-right font-semibold text-blue-900">비율</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {(() => {
                              const unitCounts = misoData.records.reduce(
                                (acc, record) => {
                                  const unit = record.unit || "미분류"
                                  acc[unit] = (acc[unit] || 0) + 1
                                  return acc
                                },
                                {} as Record<string, number>,
                              )

                              const unitStats = Object.entries(unitCounts)
                                .map(([unit, count]) => ({
                                  unit,
                                  count,
                                  ratio_pct: Math.round((count / misoData.records.length) * 100),
                                }))
                                .sort((a, b) => b.count - a.count)

                              return [
                                ...unitStats,
                                {
                                  unit: "합계",
                                  count: misoData.records.length,
                                  ratio_pct: 100,
                                },
                              ]
                            })().map((item, index) => (
                              <tr
                                key={index}
                                className={`hover:bg-blue-50/30 ${
                                  item.unit === "합계" ? "bg-blue-100 font-bold border-t-2 border-blue-300" : ""
                                }`}
                              >
                                <td
                                  className={`px-4 py-3 text-gray-900 ${item.unit === "합계" ? "font-bold" : "font-medium"}`}
                                >
                                  {item.unit}
                                </td>
                                <td
                                  className={`px-4 py-3 text-right ${item.unit === "합계" ? "font-bold text-blue-600" : "text-gray-700"}`}
                                >
                                  {item.count}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <span
                                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                      item.unit === "합계"
                                        ? "bg-blue-200 text-blue-900 font-bold"
                                        : "bg-blue-100 text-blue-800"
                                    }`}
                                  >
                                    {item.ratio_pct}%
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <div className="w-1.5 h-4 bg-green-500 rounded-full mr-2"></div>
                        부서별 분석 (담당 부서)
                      </h4>
                      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-green-50">
                            <tr>
                              <th className="px-4 py-3 text-left font-semibold text-green-900">부서</th>
                              <th className="px-4 py-3 text-right font-semibold text-green-900">건수</th>
                              <th className="px-4 py-3 text-right font-semibold text-green-900">비율</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {(() => {
                              const deptCounts = misoData.records.reduce(
                                (acc, record) => {
                                  const dept = record.design_department_work || record.issue_department || "미분류"
                                  if (dept && dept !== "null") {
                                    acc[dept] = (acc[dept] || 0) + 1
                                  }
                                  return acc
                                },
                                {} as Record<string, number>,
                              )

                              const deptStats = Object.entries(deptCounts)
                                .map(([dept, count]) => ({
                                  dept,
                                  count,
                                  ratio_pct: Math.round((count / misoData.records.length) * 100),
                                }))
                                .sort((a, b) => b.count - a.count)

                              return [
                                ...deptStats,
                                {
                                  dept: "합계",
                                  count: misoData.records.length,
                                  ratio_pct: 100,
                                },
                              ]
                            })().map((item, index) => (
                              <tr
                                key={index}
                                className={`hover:bg-green-50/30 ${
                                  item.dept === "합계" ? "bg-green-100 font-bold border-t-2 border-green-300" : ""
                                }`}
                              >
                                <td
                                  className={`px-4 py-3 text-gray-900 ${item.dept === "합계" ? "font-bold" : "font-medium"}`}
                                >
                                  {item.dept}
                                </td>
                                <td
                                  className={`px-4 py-3 text-right ${item.dept === "합계" ? "font-bold text-green-600" : "text-gray-700"}`}
                                >
                                  {item.count}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <span
                                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                      item.dept === "합계"
                                        ? "bg-green-200 text-green-900 font-bold"
                                        : "bg-green-100 text-green-800"
                                    }`}
                                  >
                                    {item.ratio_pct}%
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <div className="w-1.5 h-4 bg-amber-500 rounded-full mr-2"></div>
                        설비별 분석
                      </h4>
                      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-amber-50">
                            <tr>
                              <th className="px-4 py-3 text-left font-semibold text-amber-900">설비</th>
                              <th className="px-4 py-3 text-right font-semibold text-amber-900">건수</th>
                              <th className="px-4 py-3 text-right font-semibold text-amber-900">비율</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {(() => {
                              let equipmentCounts: Record<string, number> = {}

                              if (misoData?.equipment && Array.isArray(misoData.equipment)) {
                                // Use the parsed equipment array from MISO API
                                equipmentCounts = misoData.equipment.reduce(
                                  (acc, equipment) => {
                                    const equipmentName = equipment || "미분류"
                                    acc[equipmentName] = (acc[equipmentName] || 0) + 1
                                    return acc
                                  },
                                  {} as Record<string, number>,
                                )
                              } else {
                                // Fallback to tm_title if equipment data is not available
                                equipmentCounts = misoData.records.reduce(
                                  (acc, record) => {
                                    const equipment = record.tm_title || "미분류"
                                    acc[equipment] = (acc[equipment] || 0) + 1
                                    return acc
                                  },
                                  {} as Record<string, number>,
                                )
                              }

                              const equipmentStats = Object.entries(equipmentCounts)
                                .map(([equipment, count]) => ({
                                  equipment,
                                  count,
                                  ratio_pct: Math.round(
                                    (count / (misoData?.equipment?.length || misoData.records.length)) * 100,
                                  ),
                                }))
                                .sort((a, b) => b.count - a.count)
                                .slice(0, 10) // Show top 10

                              return [
                                ...equipmentStats,
                                {
                                  equipment: "합계",
                                  count: misoData?.equipment?.length || misoData.records.length,
                                  ratio_pct: 100,
                                },
                              ]
                            })().map((item, index) => (
                              <tr
                                key={index}
                                className={`hover:bg-amber-50/30 ${
                                  item.equipment === "합계" ? "bg-amber-100 font-bold border-t-2 border-amber-300" : ""
                                }`}
                              >
                                <td
                                  className={`px-4 py-3 text-gray-900 ${item.equipment === "합계" ? "font-bold" : "font-medium"}`}
                                >
                                  <div className="truncate max-w-48" title={item.equipment}>
                                    {item.equipment}
                                  </div>
                                </td>
                                <td
                                  className={`px-4 py-3 text-right ${item.equipment === "합계" ? "font-bold text-amber-600" : "text-gray-700"}`}
                                >
                                  {item.count}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <span
                                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                      item.equipment === "합계"
                                        ? "bg-amber-200 text-amber-900 font-bold"
                                        : "bg-amber-100 text-amber-800"
                                    }`}
                                  >
                                    {item.ratio_pct}%
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <div className="w-1.5 h-4 bg-red-500 rounded-full mr-2"></div>
                        고장원인별 분석
                      </h4>
                      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-red-50">
                            <tr>
                              <th className="px-4 py-3 text-left font-semibold text-red-900">원인</th>
                              <th className="px-4 py-3 text-right font-semibold text-red-900">건수</th>
                              <th className="px-4 py-3 text-right font-semibold text-red-900">비율</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {(() => {
                              const symptomCounts = misoData.records.reduce(
                                (acc, record) => {
                                  const symptom = record.symptom || "미분류"
                                  if (symptom && symptom !== "null") {
                                    acc[symptom] = (acc[symptom] || 0) + 1
                                  }
                                  return acc
                                },
                                {} as Record<string, number>,
                              )

                              const symptomStats = Object.entries(symptomCounts)
                                .map(([symptom, count]) => ({
                                  symptom,
                                  count,
                                  ratio_pct: Math.round((count / misoData.records.length) * 100),
                                }))
                                .sort((a, b) => b.count - a.count)

                              return symptomStats
                            })().map((item, index) => (
                              <tr key={index} className="hover:bg-red-50/30">
                                <td className="px-4 py-3 text-gray-900 font-medium">
                                  <div className="truncate max-w-48" title={item.symptom}>
                                    {item.symptom}
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-right text-gray-700">{item.count}</td>
                                <td className="px-4 py-3 text-right">
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                    {item.ratio_pct}%
                                  </span>
                                </td>
                              </tr>
                            ))}
                            <tr className="bg-red-100 font-bold border-t-2 border-red-300">
                              <td className="px-4 py-3 text-gray-900 font-bold">합계</td>
                              <td className="px-4 py-3 text-right font-bold text-red-600">{misoData.records.length}</td>
                              <td className="px-4 py-3 text-right">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-200 text-red-900 font-bold">
                                  100%
                                </span>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        ) : (
          <main className="max-w-7xl mx-auto px-6 py-8">
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">고장/정비이력 분석</h1>
                <p className="text-gray-600 max-w-md mx-auto leading-relaxed">
                  메인 화면에서 설비 관련 질문을 검색하면 AI 분석 결과를 이곳에서 확인할 수 있습니다
                </p>
              </div>

              <Link
                href="/"
                className="inline-flex items-center px-6 py-3 text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                홈으로 돌아가서 검색하기
              </Link>
            </div>
          </main>
        )}
      </div>
    </AppLayout>
  )
}
