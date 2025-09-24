"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, X, Search } from "lucide-react"
import { format } from "date-fns"
import { ko } from "date-fns/locale"

interface SearchFilter {
  keyword: string
  category: string
  status: string
  dateFrom: Date | undefined
  dateTo: Date | undefined
  department: string
}

interface AdvancedSearchProps {
  onSearch: (filters: SearchFilter) => void
  categories?: string[]
  statuses?: string[]
  departments?: string[]
  className?: string
}

export function AdvancedSearch({
  onSearch,
  categories = [],
  statuses = [],
  departments = [],
  className = "",
}: AdvancedSearchProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [filters, setFilters] = useState<SearchFilter>({
    keyword: "",
    category: "all",
    status: "all",
    dateFrom: undefined,
    dateTo: undefined,
    department: "all",
  })

  const [activeFilters, setActiveFilters] = useState<string[]>([])

  const handleSearch = () => {
    onSearch(filters)

    // 활성 필터 업데이트
    const active: string[] = []
    if (filters.keyword) active.push(`키워드: ${filters.keyword}`)
    if (filters.category !== "all") active.push(`분류: ${filters.category}`)
    if (filters.status !== "all") active.push(`상태: ${filters.status}`)
    if (filters.department !== "all") active.push(`부서: ${filters.department}`)
    if (filters.dateFrom) active.push(`시작일: ${format(filters.dateFrom, "yyyy-MM-dd")}`)
    if (filters.dateTo) active.push(`종료일: ${format(filters.dateTo, "yyyy-MM-dd")}`)

    setActiveFilters(active)
    setIsOpen(false)
  }

  const handleReset = () => {
    const resetFilters = {
      keyword: "",
      category: "all",
      status: "all",
      dateFrom: undefined,
      dateTo: undefined,
      department: "all",
    }
    setFilters(resetFilters)
    setActiveFilters([])
    onSearch(resetFilters)
  }

  const removeFilter = (filterText: string) => {
    const newActiveFilters = activeFilters.filter((f) => f !== filterText)
    setActiveFilters(newActiveFilters)

    // 필터 상태도 업데이트
    if (filterText.startsWith("키워드:")) {
      setFilters((prev) => ({ ...prev, keyword: "" }))
    } else if (filterText.startsWith("분류:")) {
      setFilters((prev) => ({ ...prev, category: "all" }))
    } else if (filterText.startsWith("상태:")) {
      setFilters((prev) => ({ ...prev, status: "all" }))
    } else if (filterText.startsWith("부서:")) {
      setFilters((prev) => ({ ...prev, department: "all" }))
    } else if (filterText.startsWith("시작일:")) {
      setFilters((prev) => ({ ...prev, dateFrom: undefined }))
    } else if (filterText.startsWith("종료일:")) {
      setFilters((prev) => ({ ...prev, dateTo: undefined }))
    }
  }

  return (
    <div className={className}>
      <div className="flex items-center gap-2 mb-4">
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2 bg-transparent">
              <Search className="h-4 w-4" />
              고급 검색
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-96" align="start">
            <Card className="border-0 shadow-none">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">고급 검색</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="keyword">키워드</Label>
                  <Input
                    id="keyword"
                    placeholder="검색어를 입력하세요"
                    value={filters.keyword}
                    onChange={(e) => setFilters((prev) => ({ ...prev, keyword: e.target.value }))}
                  />
                </div>

                {categories.length > 0 && (
                  <div>
                    <Label>분류</Label>
                    <Select
                      value={filters.category}
                      onValueChange={(value) => setFilters((prev) => ({ ...prev, category: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">전체</SelectItem>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {statuses.length > 0 && (
                  <div>
                    <Label>상태</Label>
                    <Select
                      value={filters.status}
                      onValueChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">전체</SelectItem>
                        {statuses.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {departments.length > 0 && (
                  <div>
                    <Label>부서</Label>
                    <Select
                      value={filters.department}
                      onValueChange={(value) => setFilters((prev) => ({ ...prev, department: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">전체</SelectItem>
                        {departments.map((dept) => (
                          <SelectItem key={dept} value={dept}>
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>시작일</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start text-left font-normal bg-transparent">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {filters.dateFrom ? format(filters.dateFrom, "yyyy-MM-dd", { locale: ko }) : "선택"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={filters.dateFrom}
                          onSelect={(date) => setFilters((prev) => ({ ...prev, dateFrom: date }))}
                          locale={ko}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div>
                    <Label>종료일</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start text-left font-normal bg-transparent">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {filters.dateTo ? format(filters.dateTo, "yyyy-MM-dd", { locale: ko }) : "선택"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={filters.dateTo}
                          onSelect={(date) => setFilters((prev) => ({ ...prev, dateTo: date }))}
                          locale={ko}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button onClick={handleSearch} className="flex-1">
                    검색
                  </Button>
                  <Button variant="outline" onClick={handleReset}>
                    초기화
                  </Button>
                </div>
              </CardContent>
            </Card>
          </PopoverContent>
        </Popover>

        {activeFilters.length > 0 && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            전체 초기화
          </Button>
        )}
      </div>

      {/* 활성 필터 표시 */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {activeFilters.map((filter, index) => (
            <Badge key={index} variant="secondary" className="flex items-center gap-1">
              {filter}
              <X className="h-3 w-3 cursor-pointer hover:text-red-500" onClick={() => removeFilter(filter)} />
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
