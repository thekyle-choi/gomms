import { NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase-server"

type InsightVariant = "trend" | "prevent" | "urgent"

type InsightItem = {
  variant: InsightVariant
  title: string
  description: string
}

export async function GET() {
  try {
    const supabase = createSupabaseServerClient()

    const now = new Date()
    const days = 7
    const from = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
    const fromIso = from.toISOString()

    // 최근 고장/정비 이력
    const { data: records, error: recordsError } = await supabase
      .from("maintenance_records")
      .select("id, type, severity, status, reported_at, equipment:equipment_id(id, name, department, type)")
      .gte("reported_at", fromIso)

    if (recordsError) throw recordsError

    // 최근 운전 데이터 (이상치 기반 예방정비 시사)
    const { data: ops, error: opsError } = await supabase
      .from("operation_data")
      .select("id, data_type, value, unit, threshold_min, threshold_max, is_abnormal, recorded_at")
      .gte("recorded_at", fromIso)

    if (opsError) throw opsError

    // 집계 로직
    const totalRecords = records?.length ?? 0
    const byDepartment = new Map<string, number>()
    const openSevere = records?.filter((r) =>
      ["high", "critical"].includes((r.severity || "").toLowerCase()) &&
      !["completed", "closed"].includes((r.status || "").toLowerCase())
    ) ?? []

    for (const r of records ?? []) {
      const dept = r.equipment?.department || "기타"
      byDepartment.set(dept, (byDepartment.get(dept) || 0) + 1)
    }

    const topDept = Array.from(byDepartment.entries()).sort((a, b) => b[1] - a[1])[0]

    // 운전데이터 이상치 집계
    let abnormalCount = 0
    const byDataType = new Map<string, number>()
    for (const o of ops ?? []) {
      const belowMin = typeof o.threshold_min === "number" && Number(o.value) < Number(o.threshold_min)
      const aboveMax = typeof o.threshold_max === "number" && Number(o.value) > Number(o.threshold_max)
      const abnormal = Boolean(o.is_abnormal) || belowMin || aboveMax
      if (abnormal) {
        abnormalCount += 1
        const key = o.data_type || "기타"
        byDataType.set(key, (byDataType.get(key) || 0) + 1)
      }
    }
    const topDataType = Array.from(byDataType.entries()).sort((a, b) => b[1] - a[1])[0]

    const items: InsightItem[] = []

    // Trend
    items.push({
      variant: "trend",
      title: "주요 트렌드",
      description:
        totalRecords > 0
          ? topDept
            ? `최근 ${days}일 동안 고장/정비 ${totalRecords}건 발생, ${topDept[0]}에서 ${topDept[1]}건으로 가장 많습니다.`
            : `최근 ${days}일 동안 고장/정비 ${totalRecords}건이 기록되었습니다.`
          : `최근 ${days}일 동안 신규 고장/정비 기록이 없습니다.`,
    })

    // Preventive
    items.push({
      variant: "prevent",
      title: "예방정비 권장",
      description:
        abnormalCount > 0
          ? topDataType
            ? `운전 데이터 이상징후 ${abnormalCount}건 감지됨. 특히 ${topDataType[0]} 지표에서 이상이 많습니다.`
            : `운전 데이터 이상징후 ${abnormalCount}건이 감지되었습니다.`
          : "최근 이상징후가 감지되지 않았습니다.",
    })

    // Urgent
    const severeCount = openSevere.length
    items.push({
      variant: "urgent",
      title: "즉시 조치 필요",
      description:
        severeCount > 0
          ? `미해결의 심각도 높은 이슈 ${severeCount}건이 있습니다. 우선 조치가 필요합니다.`
          : "심각도 높은 미해결 이슈는 없습니다.",
    })

    return NextResponse.json({ success: true, data: { items } })
  } catch (error) {
    console.error("/api/insights error", error)
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 })
  }
}


