import { type NextRequest, NextResponse } from "next/server"
import { operationData } from "@/lib/mock-data"

// GET /api/operation - 운전 데이터 조회
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const equipmentId = searchParams.get("equipmentId")
  const dataType = searchParams.get("dataType")
  const startDate = searchParams.get("startDate")
  const endDate = searchParams.get("endDate")

  let filteredData = operationData

  if (equipmentId) {
    filteredData = filteredData.filter((data) => data.equipmentId === equipmentId)
  }

  if (dataType) {
    filteredData = filteredData.map((data) => ({
      ...data,
      data: data.data.filter((item) => item.type === dataType),
    }))
  }

  if (startDate && endDate) {
    filteredData = filteredData.map((data) => ({
      ...data,
      data: data.data.filter((item) => item.timestamp >= startDate && item.timestamp <= endDate),
    }))
  }

  return NextResponse.json({
    success: true,
    data: filteredData,
  })
}

// POST /api/operation - 새 운전 데이터 추가
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { equipmentId, type, value, unit, threshold } = body

    const newData = {
      equipmentId,
      type,
      value: Number.parseFloat(value),
      unit,
      threshold: threshold || 100,
      timestamp: new Date().toISOString(),
      status: value > (threshold || 100) ? "warning" : "normal",
    }

    console.log("[v0] 새 운전 데이터 추가:", newData)

    return NextResponse.json({
      success: true,
      data: newData,
      message: "운전 데이터가 성공적으로 추가되었습니다.",
    })
  } catch (error) {
    console.error("[v0] 운전 데이터 추가 오류:", error)
    return NextResponse.json({ success: false, message: "운전 데이터 추가 중 오류가 발생했습니다." }, { status: 500 })
  }
}
