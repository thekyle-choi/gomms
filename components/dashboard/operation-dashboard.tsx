"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown, Factory, Zap, Target } from "lucide-react"
import type { OperationData, ProductionData, EnergyData, QualityData } from "@/lib/types"

interface OperationDashboardProps {
  data: OperationData
  timestamp: string
}

export function OperationDashboard({ data, timestamp }: OperationDashboardProps) {
  const formatTimestamp = (ts: string) => {
    return new Date(ts).toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatNumber = (num: number, decimals: number = 1) => {
    return num.toLocaleString('ko-KR', { 
      minimumFractionDigits: decimals, 
      maximumFractionDigits: decimals 
    })
  }

  const getTrendIcon = (current: number, target: number) => {
    if (current >= target) {
      return <TrendingUp className="h-4 w-4 text-green-500" />
    } else {
      return <TrendingDown className="h-4 w-4 text-red-500" />
    }
  }

  const getQualityTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'declining':
        return <TrendingDown className="h-4 w-4 text-red-500" />
      default:
        return <div className="h-4 w-4" />
    }
  }

  return (
    <>
      {/* Header */}
      <div className="px-12 py-8 flex-shrink-0">
        <h1 className="text-xl font-medium text-gray-900 mb-2">
          운영 현황
        </h1>
        <p className="text-sm text-gray-500">
          {formatTimestamp(timestamp)} 기준
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-12 pb-8">
        <div className="space-y-6">
          {/* Production Data */}
          {data.production && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Factory className="h-5 w-5" />
                  <span>생산 현황</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">현재 생산율</span>
                        <div className="flex items-center space-x-1">
                          {getTrendIcon(data.production.current_rate, data.production.target_rate)}
                          <span className="text-lg font-bold text-gray-900">
                            {formatNumber(data.production.current_rate)}%
                          </span>
                        </div>
                      </div>
                      <Progress 
                        value={data.production.current_rate} 
                        className="h-3"
                      />
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>목표: {formatNumber(data.production.target_rate)}%</span>
                        <span>달성률: {formatNumber((data.production.current_rate / data.production.target_rate) * 100)}%</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">일일 생산량</span>
                        <div className="text-right">
                          <div className="text-lg font-bold text-gray-900">
                            {formatNumber(data.production.daily_output, 0)}
                          </div>
                          <div className="text-xs text-gray-500">
                            목표: {formatNumber(data.production.daily_target, 0)}
                          </div>
                        </div>
                      </div>
                      <Progress 
                        value={(data.production.daily_output / data.production.daily_target) * 100} 
                        className="h-2 mt-2"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {formatNumber(data.production.current_rate)}%
                      </div>
                      <div className="text-sm text-blue-600">현재 가동률</div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {formatNumber(data.production.daily_output - data.production.daily_target, 0)}
                      </div>
                      <div className="text-sm text-green-600">
                        목표 대비 {data.production.daily_output >= data.production.daily_target ? '초과' : '부족'}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Energy Data */}
          {data.energy && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="h-5 w-5" />
                  <span>에너지 현황</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-4 bg-yellow-50 rounded-lg">
                    <div className="text-2xl font-bold text-yellow-600">
                      {formatNumber(data.energy.consumption)}
                    </div>
                    <div className="text-sm text-yellow-600">전력 소비량 (kWh)</div>
                  </div>
                  
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {formatNumber(data.energy.efficiency)}%
                    </div>
                    <div className="text-sm text-green-600">에너지 효율</div>
                  </div>
                  
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      ₩{formatNumber(data.energy.cost, 0)}
                    </div>
                    <div className="text-sm text-blue-600">일일 전력비</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quality Data */}
          {data.quality && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5" />
                  <span>품질 현황</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">불량률</span>
                      <div className="flex items-center space-x-1">
                        {getQualityTrendIcon(data.quality.trend)}
                        <span className="text-lg font-bold text-gray-900">
                          {formatNumber(data.quality.defect_rate)}%
                        </span>
                      </div>
                    </div>
                    <Progress 
                      value={(data.quality.target - data.quality.defect_rate) / data.quality.target * 100} 
                      className="h-3"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>목표: {formatNumber(data.quality.target)}% 이하</span>
                      <span className={data.quality.defect_rate <= data.quality.target ? 'text-green-600' : 'text-red-600'}>
                        {data.quality.defect_rate <= data.quality.target ? '목표 달성' : '목표 미달성'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border border-gray-200 rounded-lg">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">
                          {formatNumber(data.quality.defect_rate)}%
                        </div>
                        <div className="text-sm text-gray-600">현재 불량률</div>
                      </div>
                    </div>
                    
                    <div className="p-4 border border-gray-200 rounded-lg">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900 capitalize">
                          {data.quality.trend === 'improving' ? '개선' : 
                           data.quality.trend === 'declining' ? '악화' : '안정'}
                        </div>
                        <div className="text-sm text-gray-600">품질 추세</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Empty State */}
          {!data.production && !data.energy && !data.quality && (
            <Card>
              <CardContent className="p-8 text-center">
                <Factory className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">운영 데이터 없음</h3>
                <p className="text-gray-600">
                  현재 표시할 운영 정보가 없습니다.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}