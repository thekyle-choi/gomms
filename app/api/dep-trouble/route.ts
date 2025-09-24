import { NextResponse, type NextRequest } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase-server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get("q")?.trim()
    const unit = searchParams.get("unit")?.trim()
    const limit = Number.parseInt(searchParams.get("limit") || "50")
    const offset = Number.parseInt(searchParams.get("offset") || "0")

    const supabase = createSupabaseServerClient()

    // 기본 쿼리
    let query = supabase
      .from("dep_trouble_memo")
      .select("TM번호, 호기, TM제목, 발행일자, 설비명칭, 작업오더, 증상, 고장원인")
      .order("TM번호", { ascending: false })
      .range(offset, offset + limit - 1)

    // 필터 조건
    if (unit) {
      query = query.eq("호기", unit)
    }

    if (q) {
      // 간단한 OR 검색: 제목/설비명칭/증상/고장원인
      query = query.or(
        [
          `TM제목.ilike.%${q}%`,
          `설비명칭.ilike.%${q}%`,
          `증상.ilike.%${q}%`,
          `고장원인.ilike.%${q}%`,
          `작업오더.ilike.%${q}%`,
        ].join(","),
      )
    }

    const { data, error } = await query

    if (error) {
      console.error("[dep-trouble] Supabase error:", error)
      return NextResponse.json({ success: false, message: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error("[dep-trouble] API error:", error)
    return NextResponse.json({ success: false, message: "서버 오류가 발생했습니다." }, { status: 500 })
  }
}


