"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Brain, TrendingUp, AlertTriangle, CheckCircle, Clock, Target } from "lucide-react"
import type { AnalysisData, AnalysisInsight, Prediction, Anomaly } from "@/lib/types"

interface AnalysisDashboardProps {
  data: AnalysisData
  timestamp: string
}

export function AnalysisDashboard({ data, timestamp }: AnalysisDashboardProps) {
  const formatTimestamp = (ts: string) => {
    return new Date(ts).toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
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

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600'
    if (confidence >= 0.6) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getRemainingDaysColor = (days: number) => {
    if (days <= 30) return 'text-red-600'
    if (days <= 60) return 'text-yellow-600'
    return 'text-green-600'
  }

  return (
    <>
      {/* Header */}
      <div className="px-12 py-8 flex-shrink-0">
        <h1 className="text-xl font-medium text-gray-900 mb-2">
          AI 분석 리포트
        </h1>
        <p className="text-sm text-gray-500">
          {formatTimestamp(timestamp)} 기준
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-12 pb-8">
        <div className="space-y-6">
          {/* Insights */}
          {data.insights && data.insights.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Brain className="h-5 w-5" />
                  <span>주요 인사이트</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.insights.map((insight: AnalysisInsight, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-lg bg-blue-50/30">
                      <div className="mb-3">
                        <h3 className="font-medium text-gray-900 mb-1">{insight.title}</h3>
                        <p className="text-sm text-gray-700">{insight.description}</p>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="flex items-center space-x-1 mb-1">
                            <Target className="h-4 w-4 text-green-600" />
                            <span className="font-medium text-gray-700">예상 효과</span>
                          </div>
                          <p className="text-green-700">{insight.impact}</p>
                        </div>
                        
                        <div>
                          <div className="flex items-center space-x-1 mb-1">
                            <CheckCircle className="h-4 w-4 text-blue-600" />
                            <span className="font-medium text-gray-700">권장 조치</span>
                          </div>
                          <p className="text-blue-700">{insight.action}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Predictions */}
          {data.predictions && data.predictions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>예측 분석</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.predictions.map((prediction: Prediction, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-gray-900">{prediction.equipment}</h3>
                          <p className="text-sm text-gray-600">{prediction.parameter}</p>
                        </div>
                        <Badge variant="outline" className={getConfidenceColor(prediction.confidence)}>
                          신뢰도 {Math.round(prediction.confidence * 100)}%
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>예상 잔여 수명:</span>
                          <span className={`font-medium ${getRemainingDaysColor(prediction.remaining_days)}`}>
                            {prediction.remaining_days}일
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Anomalies */}
          {data.anomalies && data.anomalies.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5" />
                  <span>이상 징후 감지</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.anomalies.map((anomaly: Anomaly, index) => (
                    <Alert key={index} className={`border-l-4 ${
                      anomaly.severity === 'high' ? 'border-red-500 bg-red-50' :
                      anomaly.severity === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                      'border-blue-500 bg-blue-50'
                    }`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <h4 className="font-medium text-gray-900">{anomaly.equipment}</h4>
                            <Badge className={getSeverityColor(anomaly.severity)}>
                              {anomaly.severity === 'high' ? '높음' : 
                               anomaly.severity === 'medium' ? '보통' : '낮음'}
                            </Badge>
                          </div>
                          <AlertDescription className="text-gray-700">
                            <strong>{anomaly.parameter}</strong>에서 이상 징후가 감지되었습니다.
                          </AlertDescription>
                        </div>
                        <time className="text-xs text-gray-500 ml-4">
                          {new Date(anomaly.detected_at).toLocaleString('ko-KR')}
                        </time>
                      </div>
                    </Alert>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Summary Stats */}
          {(data.insights || data.predictions || data.anomalies) && (
            <Card>
              <CardHeader>
                <CardTitle>분석 요약</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {data.insights?.length || 0}
                    </div>
                    <div className="text-sm text-blue-600">주요 인사이트</div>
                  </div>
                  
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {data.predictions?.length || 0}
                    </div>
                    <div className="text-sm text-green-600">예측 분석</div>
                  </div>
                  
                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <div className="text-2xl font-bold text-yellow-600">
                      {data.anomalies?.length || 0}
                    </div>
                    <div className="text-sm text-yellow-600">이상 징후</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Empty State */}
          {(!data.insights || data.insights.length === 0) &&
           (!data.predictions || data.predictions.length === 0) &&
           (!data.anomalies || data.anomalies.length === 0) && (
            <Card>
              <CardContent className="p-8 text-center">
                <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">분석 데이터 없음</h3>
                <p className="text-gray-600">
                  현재 표시할 분석 결과가 없습니다.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}