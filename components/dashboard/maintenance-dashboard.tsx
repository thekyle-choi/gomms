"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, User, Wrench, AlertTriangle } from "lucide-react"
import type { MaintenanceData, MaintenanceSchedule, MaintenanceHistory, MaintenanceRecommendation } from "@/lib/types"

interface MaintenanceDashboardProps {
  data: MaintenanceData
  timestamp: string
}

export function MaintenanceDashboard({ data, timestamp }: MaintenanceDashboardProps) {
  const formatTimestamp = (ts: string) => {
    return new Date(ts).toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'in-progress':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'pending':
        return 'bg-gray-100 text-gray-800 border-gray-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <>
      {/* Header */}
      <div className="px-12 py-8 flex-shrink-0">
        <h1 className="text-xl font-medium text-gray-900 mb-2">
          정비 관리
        </h1>
        <p className="text-sm text-gray-500">
          {formatTimestamp(timestamp)} 기준
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-12 pb-8">
        <div className="space-y-6">
          {/* Maintenance Schedule */}
          {data.schedule && data.schedule.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>정비 일정</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.schedule.map((item: MaintenanceSchedule, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-gray-900">{item.equipment}</h3>
                          <p className="text-sm text-gray-600">{item.type}</p>
                        </div>
                        <Badge className={getPriorityColor(item.priority)}>
                          {item.priority === 'high' ? '높음' : 
                           item.priority === 'medium' ? '보통' : '낮음'}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(item.date).toLocaleDateString('ko-KR')}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{item.estimated_hours}시간</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Maintenance History */}
          {data.history && data.history.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Wrench className="h-5 w-5" />
                  <span>정비 이력</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.history.map((item: MaintenanceHistory, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-gray-900">{item.equipment}</h3>
                          <p className="text-sm text-gray-600">{item.work_type}</p>
                        </div>
                        <Badge className={getStatusColor(item.status)}>
                          {item.status === 'completed' ? '완료' : 
                           item.status === 'in-progress' ? '진행중' : '대기'}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(item.date).toLocaleDateString('ko-KR')}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <User className="h-4 w-4" />
                          <span>{item.technician}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Maintenance Recommendations */}
          {data.recommendations && data.recommendations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5" />
                  <span>정비 권장사항</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.recommendations.map((item: MaintenanceRecommendation, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-gray-900">{item.equipment}</h3>
                          <p className="text-sm text-gray-600">{item.action}</p>
                        </div>
                        <Badge className={getUrgencyColor(item.urgency)}>
                          {item.urgency === 'high' ? '긴급' : 
                           item.urgency === 'medium' ? '보통' : '일반'}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        <p><strong>사유:</strong> {item.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Empty State */}
          {(!data.schedule || data.schedule.length === 0) &&
           (!data.history || data.history.length === 0) &&
           (!data.recommendations || data.recommendations.length === 0) && (
            <Card>
              <CardContent className="p-8 text-center">
                <Wrench className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">정비 데이터 없음</h3>
                <p className="text-gray-600">
                  현재 표시할 정비 정보가 없습니다.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}