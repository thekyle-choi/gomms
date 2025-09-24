import { type NextRequest, NextResponse } from "next/server"
import { maintenanceRecords } from "@/lib/mock-data"

// GET /api/maintenance - 정비 이력 조회
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const equipmentId = searchParams.get("equipmentId")
  const type = searchParams.get("type")
  const startDate = searchParams.get("startDate")
  const endDate = searchParams.get("endDate")

  let filteredRecords = maintenanceRecords

  if (equipmentId) {
    filteredRecords = filteredRecords.filter((record) => record.equipmentId === equipmentId)
  }

  if (type) {
    filteredRecords = filteredRecords.filter((record) => record.type === type)
  }

  if (startDate && endDate) {
    filteredRecords = filteredRecords.filter((record) => record.date >= startDate && record.date <= endDate)
  }

  return NextResponse.json({
    success: true,
    data: filteredRecords,
    total: filteredRecords.length,
  })
}

// POST /api/maintenance - 새 정비 이력 추가
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { equipmentId, type, description, technician, cost } = body

    const newRecord = {
      id: `MR${Date.now()}`,
      equipmentId,
      type,
      description,
      technician,
      cost: cost || 0,
      date: new Date().toISOString().split("T")[0],
      status: "completed",
    }

    console.log("[v0] 새 정비 이력 추가:", newRecord)

    return NextResponse.json({
      success: true,
      data: newRecord,
      message: "정비 이력이 성공적으로 추가되었습니다.",
    })
  } catch (error) {
    console.error("[v0] 정비 이력 추가 오류:", error)
    return NextResponse.json({ success: false, message: "정비 이력 추가 중 오류가 발생했습니다." }, { status: 500 })
  }
}
