// API 클라이언트 유틸리티
class ApiClient {
  private baseUrl = "/api"

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`

    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error("[v0] API 요청 오류:", error)
      throw error
    }
  }

  // 설비 관련 API
  async getEquipment(params?: { search?: string; department?: string }) {
    const searchParams = new URLSearchParams()
    if (params?.search) searchParams.append("search", params.search)
    if (params?.department) searchParams.append("department", params.department)

    const query = searchParams.toString()
    return this.request(`/equipment${query ? `?${query}` : ""}`)
  }

  async addEquipment(data: any) {
    return this.request("/equipment", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // 정비 이력 관련 API
  async getMaintenanceRecords(params?: {
    equipmentId?: string
    type?: string
    startDate?: string
    endDate?: string
  }) {
    const searchParams = new URLSearchParams()
    if (params?.equipmentId) searchParams.append("equipmentId", params.equipmentId)
    if (params?.type) searchParams.append("type", params.type)
    if (params?.startDate) searchParams.append("startDate", params.startDate)
    if (params?.endDate) searchParams.append("endDate", params.endDate)

    const query = searchParams.toString()
    return this.request(`/maintenance${query ? `?${query}` : ""}`)
  }

  async addMaintenanceRecord(data: any) {
    return this.request("/maintenance", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // 운전 데이터 관련 API
  async getOperationData(params?: {
    equipmentId?: string
    dataType?: string
    startDate?: string
    endDate?: string
  }) {
    const searchParams = new URLSearchParams()
    if (params?.equipmentId) searchParams.append("equipmentId", params.equipmentId)
    if (params?.dataType) searchParams.append("dataType", params.dataType)
    if (params?.startDate) searchParams.append("startDate", params.startDate)
    if (params?.endDate) searchParams.append("endDate", params.endDate)

    const query = searchParams.toString()
    return this.request(`/operation${query ? `?${query}` : ""}`)
  }

  async addOperationData(data: any) {
    return this.request("/operation", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // 계획예방정비 관련 API
  async getPreventiveMaintenanceRecords(params?: {
    year?: string
    equipmentName?: string
    search?: string
  }) {
    const searchParams = new URLSearchParams()
    if (params?.year) searchParams.append("year", params.year)
    if (params?.equipmentName) searchParams.append("equipmentName", params.equipmentName)
    if (params?.search) searchParams.append("search", params.search)

    const query = searchParams.toString()
    return this.request(`/preventive-maintenance${query ? `?${query}` : ""}`)
  }

  async addPreventiveMaintenanceRecord(data: any) {
    return this.request("/preventive-maintenance", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }
}

export const apiClient = new ApiClient()
