"use client"

import type { EquipmentData, EquipmentParameter } from "@/lib/types"

interface EquipmentDashboardProps {
  data: EquipmentData
  timestamp: string
}

export function EquipmentDashboard({ data, timestamp }: EquipmentDashboardProps) {
  const formatTimestamp = (ts: string) => {
    return new Date(ts).toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'running':
        return '운전중'
      case 'normal':
        return '정상'
      case 'warning':
        return '경고'
      case 'error':
        return '오류'
      case 'stopped':
        return '정지'
      default:
        return '상태 불명'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
      case 'normal':
        return 'bg-green-100 text-green-700'
      case 'warning':
        return 'bg-yellow-100 text-yellow-700'
      case 'error':
      case 'stopped':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getParameterStatusLabel = (status: string) => {
    switch (status) {
      case 'normal':
        return '정상'
      case 'warning':
        return '경고'
      case 'error':
        return '위험'
      default:
        return '불명'
    }
  }

  const renderSingleEquipment = () => (
    <div className="space-y-8">
      {/* Equipment Header */}
      <section className="py-8 border-b border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-normal text-gray-900 mb-1">{data.name || '설비명 없음'}</h2>
            <p className="text-sm text-gray-500 font-normal">{data.equipment_id}</p>
          </div>
          <span className={`text-xs px-3 py-1 rounded-sm font-normal ${getStatusColor(data.status || 'normal')}`}>
            {getStatusLabel(data.status || 'normal')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {data.efficiency && (
            <div>
              <p className="text-sm text-gray-500 font-normal mb-2">가동률</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-normal text-gray-900">{data.efficiency}</span>
                <span className="text-sm text-gray-500">%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-sm h-1.5 mt-3">
                <div 
                  className="h-1.5 rounded-sm bg-gray-600 transition-all duration-500"
                  style={{ width: `${data.efficiency}%` }}
                />
              </div>
            </div>
          )}

          {data.last_maintenance && (
            <div>
              <p className="text-sm text-gray-500 font-normal mb-2">최근 정비</p>
              <p className="text-base font-normal text-gray-900">
                {new Date(data.last_maintenance).toLocaleDateString('ko-KR')}
              </p>
            </div>
          )}

          {data.next_maintenance && (
            <div>
              <p className="text-sm text-gray-500 font-normal mb-2">다음 정비</p>
              <p className="text-base font-normal text-gray-900">
                {new Date(data.next_maintenance).toLocaleDateString('ko-KR')}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Parameters */}
      {data.parameters && data.parameters.length > 0 && (
        <section className="py-8 border-b border-gray-100 last:border-b-0">
          <h3 className="text-lg font-normal text-gray-900 mb-8">운전 파라미터</h3>
          <div className="space-y-8">
            {data.parameters.map((param: EquipmentParameter, index) => (
              <div key={index} className="flex items-center justify-between py-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-1">
                    <h4 className="text-base font-normal text-gray-900">{param.name}</h4>
                    <span className={`text-xs px-2 py-1 rounded-sm font-normal ${getStatusColor(param.status)}`}>
                      {getParameterStatusLabel(param.status)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 font-normal">
                    정상 범위: {param.normal_range[0]} - {param.normal_range[1]} {param.unit}
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-baseline space-x-2">
                    <span className="text-2xl font-normal text-gray-900">{param.value}</span>
                    <span className="text-sm text-gray-500">{param.unit}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Trends */}
      {data.trends && (
        <section className="py-8">
          <h3 className="text-lg font-normal text-gray-900 mb-8">운전 트렌드</h3>
          {data.trends.efficiency && (
            <div>
              <h4 className="text-base font-normal text-gray-700 mb-6">가동률 추이</h4>
              <div className="bg-gray-50 p-6 rounded-sm">
                <div className="flex items-end justify-between space-x-2 h-24">
                  {data.trends.efficiency.map((value: number, index: number) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div className="w-full flex flex-col justify-end h-20">
                        <div 
                          className="w-full bg-gray-600 rounded-sm"
                          style={{ height: `${(value / 100) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 mt-2 font-normal">
                        {data.trends.timestamps?.[index]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  )

  const renderEquipmentList = () => (
    <section className="py-8">
      <h2 className="text-lg font-normal text-gray-900 mb-8">설비 목록</h2>
      <div className="space-y-6">
        {data.equipment_list?.map((equipment, index) => (
          <article key={equipment.equipment_id || index} className="py-4 border-b border-gray-100 last:border-b-0">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-1">
                  <h3 className="text-base font-normal text-gray-900">{equipment.name}</h3>
                  <span className={`text-xs px-2 py-1 rounded-sm font-normal ${getStatusColor(equipment.status)}`}>
                    {getStatusLabel(equipment.status)}
                  </span>
                </div>
                <p className="text-sm text-gray-500 font-normal">{equipment.equipment_id}</p>
                {equipment.alerts > 0 && (
                  <p className="text-xs text-red-600 font-normal mt-1">
                    알림 {equipment.alerts}건
                  </p>
                )}
              </div>
              <div className="text-right">
                <div className="flex items-baseline space-x-2">
                  <span className="text-xl font-normal text-gray-900">{equipment.efficiency}</span>
                  <span className="text-sm text-gray-500">%</span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )

  return (
    <>
      {/* Header */}
      <div className="px-12 py-8 flex-shrink-0 border-b border-gray-100">
        <h1 className="text-xl font-normal text-gray-900 mb-2">
          설비 현황
        </h1>
        <p className="text-sm text-gray-500 font-normal">
          {formatTimestamp(timestamp)} 기준
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-12 pb-8">
        {data.equipment_list ? renderEquipmentList() : renderSingleEquipment()}
      </div>
    </>
  )
}