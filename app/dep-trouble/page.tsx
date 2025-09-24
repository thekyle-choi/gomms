"use client"

import { useEffect, useMemo, useState } from "react"
import { AppLayout } from "@/components/layout/app-layout"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"

type Row = {
  TM번호: number
  호기: string | null
  TM제목: string | null
  발행일자: string | null
  설비명칭: string | null
  작업오더: string | null
  증상: string | null
  고장원인: string | null
}

const DEFAULT_LIMIT = 50

export default function DepTroublePage() {
  const { toast } = useToast()
  const [q, setQ] = useState<string>("")
  const [unit, setUnit] = useState<string>("")
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [offset, setOffset] = useState<number>(0)
  const [hasMore, setHasMore] = useState<boolean>(false)

  const queryParams = useMemo(() => {
    const params = new URLSearchParams()
    if (q) params.set("q", q)
    if (unit) params.set("unit", unit)
    params.set("limit", String(DEFAULT_LIMIT))
    params.set("offset", String(offset))
    return params.toString()
  }, [q, unit, offset])

  const fetchData = async (opts?: { append?: boolean }) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/dep-trouble?${queryParams}`, { cache: "no-store" })
      const json = await res.json()
      if (!json.success) throw new Error(json.message || "조회 실패")

      const data: Row[] = json.data ?? []
      setRows((prev) => (opts?.append ? [...prev, ...data] : data))
      setHasMore(data.length === DEFAULT_LIMIT)
    } catch (error) {
      toast({ title: "조회 오류", description: (error as Error).message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // 초기 조회 및 필터 변경 시 조회
    void fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryParams])

  const handleSearch = () => {
    setOffset(0)
    void fetchData()
  }

  const handleLoadMore = () => {
    const nextOffset = offset + DEFAULT_LIMIT
    setOffset(nextOffset)
    void fetchData({ append: true })
  }

  return (
    <AppLayout>
      <div className="h-full overflow-auto">
        <div className="max-w-screen-2xl mx-auto px-4 py-6 font-['Pretendard']">
          <div className="space-y-6">
            <Card className="border-gray-100 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-medium text-gray-900">설비 고장 조회</CardTitle>
                <p className="text-sm text-gray-500 mt-1">설비 고장 이력을 검색하고 조회하세요</p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    placeholder="키워드 (제목/설비명칭/증상/고장원인/작업오더)"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    className="border-gray-200 focus:border-gray-300 text-sm"
                  />
                  <Select value={unit === "" ? undefined : unit} onValueChange={(v) => setUnit(v === "ALL" ? "" : v)}>
                    <SelectTrigger className="border-gray-200 focus:border-gray-300 text-sm">
                      <SelectValue placeholder="호기 선택 (전체)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">전체</SelectItem>
                      <SelectItem value="#1호기">#1호기</SelectItem>
                      <SelectItem value="#2호기">#2호기</SelectItem>
                      <SelectItem value="#3호기">#3호기</SelectItem>
                      <SelectItem value="#4호기">#4호기</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button 
                    onClick={handleSearch} 
                    disabled={loading} 
                    className="w-full md:w-auto bg-gray-900 hover:bg-gray-800 text-white font-medium"
                  >
                    {loading ? "조회 중..." : "조회"}
                  </Button>
                </div>

                <div className="rounded-lg border border-gray-100 bg-white">
                  <div className="max-h-[calc(100vh-350px)] overflow-auto">
                    <Table>
                      <TableHeader className="sticky top-0 bg-white z-10">
                        <TableRow className="bg-gray-50/50">
                          <TableHead className="w-24 text-gray-700 font-medium text-xs">TM번호</TableHead>
                          <TableHead className="w-20 text-gray-700 font-medium text-xs">호기</TableHead>
                          <TableHead className="text-gray-700 font-medium text-xs">TM제목</TableHead>
                          <TableHead className="w-28 text-gray-700 font-medium text-xs">발행일자</TableHead>
                          <TableHead className="text-gray-700 font-medium text-xs">설비명칭</TableHead>
                          <TableHead className="w-32 text-gray-700 font-medium text-xs">작업오더</TableHead>
                          <TableHead className="text-gray-700 font-medium text-xs">증상</TableHead>
                          <TableHead className="text-gray-700 font-medium text-xs">고장원인</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {rows.map((r) => (
                          <TableRow key={r.TM번호} className="hover:bg-gray-50/30 transition-colors">
                            <TableCell className="font-medium text-gray-900 text-sm">{r.TM번호}</TableCell>
                            <TableCell className="text-gray-700 text-sm">{r.호기 ?? "-"}</TableCell>
                            <TableCell className="max-w-[320px] truncate text-gray-700 text-sm">{r.TM제목 ?? "-"}</TableCell>
                            <TableCell className="text-gray-700 text-sm">{r.발행일자 ?? "-"}</TableCell>
                            <TableCell className="max-w-[240px] truncate text-gray-700 text-sm">{r.설비명칭 ?? "-"}</TableCell>
                            <TableCell className="text-gray-700 text-sm">{r.작업오더 ?? "-"}</TableCell>
                            <TableCell className="max-w-[320px] truncate text-gray-700 text-sm">{r.증상 ?? "-"}</TableCell>
                            <TableCell className="max-w-[320px] truncate text-gray-700 text-sm">{r.고장원인 ?? "-"}</TableCell>
                          </TableRow>
                        ))}
                        {rows.length === 0 && !loading && (
                          <TableRow>
                            <TableCell colSpan={8} className="text-center text-gray-400 py-12 text-sm">
                              조회된 데이터가 없습니다
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <p className="text-sm text-gray-500">
                    총 {rows.length}건의 결과
                  </p>
                  <Button 
                    variant="outline" 
                    onClick={handleLoadMore} 
                    disabled={!hasMore || loading}
                    className="border-gray-200 text-gray-700 hover:bg-gray-50 font-medium text-sm"
                  >
                    {hasMore ? (loading ? "불러오는 중..." : "더 불러오기") : "더 이상 없음"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}


