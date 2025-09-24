import { type NextRequest, NextResponse } from "next/server"
import { preventiveMaintenanceRecords } from "@/lib/mock-data"

// GET /api/preventive-maintenance - 계획예방정비 조회
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const year = searchParams.get("year")
  const equipmentName = searchParams.get("equipmentName")
  const search = searchParams.get("search")

  let filteredRecords = preventiveMaintenanceRecords

  if (year) {
    filteredRecords = filteredRecords.filter((record) => record.year === Number.parseInt(year))
  }

  if (equipmentName) {
    filteredRecords = filteredRecords.filter((record) =>
      record.equipmentName.toLowerCase().includes(equipmentName.toLowerCase()),
    )
  }

  if (search) {
    filteredRecords = filteredRecords.filter(
      (record) =>
        record.equipmentName.toLowerCase().includes(search.toLowerCase()) ||
        record.unitName.toLowerCase().includes(search.toLowerCase()) ||
        record.maintenanceContent.toLowerCase().includes(search.toLowerCase()),
    )
  }

  return NextResponse.json({
    success: true,
    data: filteredRecords,
    total: filteredRecords.length,
  })
}

// POST /api/preventive-maintenance - 새 계획예방정비 추가
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { year, unitName, equipmentName, maintenanceContent, attachments } = body

    const newRecord = {
      id: `PM${Date.now()}`,
      year: Number.parseInt(year),
      unitName,
      equipmentName,
      maintenanceContent,
      attachments: attachments || [],
      createdAt: new Date().toISOString(),
      status: "planned",
    }

    console.log("[v0] 새 계획예방정비 추가:", newRecord)

    return NextResponse.json({
      success: true,
      data: newRecord,
      message: "계획예방정비가 성공적으로 추가되었습니다.",
    })
  } catch (error) {
    console.error("[v0] 계획예방정비 추가 오류:", error)
    return NextResponse.json({ success: false, message: "계획예방정비 추가 중 오류가 발생했습니다." }, { status: 500 })
  }
}
