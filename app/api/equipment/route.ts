import { type NextRequest, NextResponse } from "next/server"
import { equipmentList } from "@/lib/mock-data"

// GET /api/equipment - 설비 목록 조회
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const search = searchParams.get("search")
  const department = searchParams.get("department")

  let filteredEquipment = equipmentList

  if (search) {
    filteredEquipment = filteredEquipment.filter(
      (equipment) =>
        equipment.name.toLowerCase().includes(search.toLowerCase()) ||
        equipment.department.toLowerCase().includes(search.toLowerCase()),
    )
  }

  if (department) {
    filteredEquipment = filteredEquipment.filter((equipment) => equipment.department === department)
  }

  return NextResponse.json({
    success: true,
    data: filteredEquipment,
    total: filteredEquipment.length,
  })
}

// POST /api/equipment - 새 설비 추가
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, department, location, status } = body

    // 실제 DB 연동 시 여기서 데이터베이스에 저장
    const newEquipment = {
      id: `EQ${Date.now()}`,
      name,
      department,
      location,
      status: status || "normal",
      lastMaintenance: new Date().toISOString().split("T")[0],
    }

    console.log("[v0] 새 설비 추가:", newEquipment)

    return NextResponse.json({
      success: true,
      data: newEquipment,
      message: "설비가 성공적으로 추가되었습니다.",
    })
  } catch (error) {
    console.error("[v0] 설비 추가 오류:", error)
    return NextResponse.json({ success: false, message: "설비 추가 중 오류가 발생했습니다." }, { status: 500 })
  }
}
