"use client"

import type React from "react"

import { useState } from "react"
import { AppLayout } from "@/components/layout/app-layout"
import { ArrowLeft, Plus, Download, Eye, FileText, ImageIcon, File, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileUpload } from "@/components/ui/file-upload"
import { preventiveMaintenanceRecords } from "@/lib/mock-data"
import Link from "next/link"

export default function PreventiveMaintenancePage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedYear, setSelectedYear] = useState<string>("all")
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    year: new Date().getFullYear().toString(),
    unitName: "",
    equipmentName: "",
    maintenanceContent: "",
    files: [] as File[],
  })

  const filteredRecords = preventiveMaintenanceRecords.filter((record) => {
    const matchesSearch =
      searchTerm === "" ||
      record.unitName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.maintenanceContent.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesYear = selectedYear === "all" || record.year === selectedYear

    return matchesSearch && matchesYear
  })

  const handleFileSelect = (files: File[]) => {
    setFormData((prev) => ({ ...prev, files }))
  }

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split(".").pop()?.toLowerCase()
    if (["jpg", "jpeg", "png", "gif"].includes(extension || "")) return <ImageIcon className="h-4 w-4" />
    if (["pdf"].includes(extension || "")) return <FileText className="h-4 w-4" />
    return <File className="h-4 w-4" />
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("정비 기록 저장:", formData)
    setShowForm(false)
    setFormData({
      year: new Date().getFullYear().toString(),
      unitName: "",
      equipmentName: "",
      maintenanceContent: "",
      files: [],
    })
  }

  return (
    <AppLayout>
      <div className="min-h-screen bg-gray-50">
        <main className="max-w-7xl mx-auto px-6 py-8">
          {/* 헤더 */}
          <div className="mb-12">
            <Link
              href="/"
              className="inline-flex items-center text-gray-500 hover:text-blue-600 mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              홈으로 돌아가기
            </Link>

            <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
                    <div className="w-2 h-8 bg-blue-600 rounded-full mr-4"></div>
                    계획예방정비
                  </h1>
                  <p className="text-gray-600">정비공사 관련 자료를 등록하고 관리합니다</p>
                </div>
                <Button
                  onClick={() => setShowForm(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
                >
                  <Plus className="w-4 h-4 mr-2" />새 기록 등록
                </Button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-8">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="호기명, 설비명, 정비내용으로 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 py-3 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                />
              </div>
              <div className="w-full md:w-48">
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger className="py-3 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
                    <SelectValue placeholder="연도 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체 연도</SelectItem>
                    <SelectItem value="2024">2024년</SelectItem>
                    <SelectItem value="2023">2023년</SelectItem>
                    <SelectItem value="2022">2022년</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {showForm && (
            <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center">
                  <div className="w-2 h-6 bg-green-600 rounded-full mr-3"></div>새 정비 기록 등록
                </h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="year" className="text-sm font-semibold text-gray-700 mb-2 block">
                      연도
                    </Label>
                    <Input
                      id="year"
                      type="number"
                      value={formData.year}
                      onChange={(e) => setFormData((prev) => ({ ...prev, year: e.target.value }))}
                      className="border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="unitName" className="text-sm font-semibold text-gray-700 mb-2 block">
                      호기명
                    </Label>
                    <Input
                      id="unitName"
                      value={formData.unitName}
                      onChange={(e) => setFormData((prev) => ({ ...prev, unitName: e.target.value }))}
                      placeholder="예: 1호기"
                      className="border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="equipmentName" className="text-sm font-semibold text-gray-700 mb-2 block">
                      설비명
                    </Label>
                    <Input
                      id="equipmentName"
                      value={formData.equipmentName}
                      onChange={(e) => setFormData((prev) => ({ ...prev, equipmentName: e.target.value }))}
                      placeholder="예: 터빈"
                      className="border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="maintenanceContent" className="text-sm font-semibold text-gray-700 mb-2 block">
                    정비내용
                  </Label>
                  <Textarea
                    id="maintenanceContent"
                    value={formData.maintenanceContent}
                    onChange={(e) => setFormData((prev) => ({ ...prev, maintenanceContent: e.target.value }))}
                    placeholder="정비 작업 내용을 상세히 입력해주세요"
                    rows={4}
                    className="border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    required
                  />
                </div>

                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">첨부파일</Label>
                  <FileUpload
                    onFileSelect={handleFileSelect}
                    maxFiles={10}
                    maxSize={100}
                    acceptedTypes={[".pdf", ".doc", ".docx", ".xls", ".xlsx", "image/*"]}
                    className="border-gray-200 rounded-lg"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
                  >
                    등록
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowForm(false)}
                    className="border-gray-200 text-gray-700 hover:bg-gray-50 px-6 py-2 rounded-lg transition-colors duration-200"
                  >
                    취소
                  </Button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <div className="w-2 h-6 bg-amber-600 rounded-full mr-3"></div>
                정비 기록 목록
                <span className="text-gray-500 ml-2">({filteredRecords.length}건)</span>
              </h2>
            </div>

            <div className="space-y-4">
              {filteredRecords.map((record) => (
                <div
                  key={record.id}
                  className="bg-gray-50 rounded-lg p-6 hover:bg-gray-100 transition-colors duration-200 border border-gray-100"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {record.year}년
                        </span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {record.unitName}
                        </span>
                        <span className="font-semibold text-gray-900">{record.equipmentName}</span>
                      </div>

                      <p className="text-gray-700 mb-4 leading-relaxed">{record.maintenanceContent}</p>

                      {record.attachments && record.attachments.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {record.attachments.map((file, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-2 rounded-lg border border-gray-200 shadow-sm"
                            >
                              {getFileIcon(file.name)}
                              <span className="font-medium">{file.name}</span>
                              <div className="flex gap-1 ml-2">
                                <button className="hover:text-blue-600 transition-colors">
                                  <Eye className="h-3 w-3" />
                                </button>
                                <button className="hover:text-blue-600 transition-colors">
                                  <Download className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="text-right text-sm text-gray-500 ml-6">
                      <p className="mb-1 font-medium">{record.createdAt}</p>
                      <p>
                        등록자: <span className="font-medium">{record.createdBy}</span>
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {filteredRecords.length === 0 && (
                <div className="text-center py-16 text-gray-500">
                  <p className="text-lg">검색 조건에 맞는 정비 기록이 없습니다.</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </AppLayout>
  )
}
