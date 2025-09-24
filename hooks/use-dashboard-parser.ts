"use client"

import { useState, useCallback } from 'react'
import type { DashboardData } from '@/lib/types'

export interface HtmlDashboardData {
  type: 'html'
  htmlContent: string
  timestamp: string
}

export type ParsedDashboardData = DashboardData | HtmlDashboardData

export function useDashboardParser() {
  const [lastParsedData, setLastParsedData] = useState<ParsedDashboardData | null>(null)
  const [parseError, setParseError] = useState<string | null>(null)

  const parseAgentResponse = useCallback((response: string): ParsedDashboardData | null => {
    try {
      setParseError(null)
      
      // 1. HTML 태그 우선 확인
      const htmlRegex = /<gomms_html[^>]*>([\s\S]*?)<\/gomms_html>/i
      const htmlMatch = response.match(htmlRegex)
      
      if (htmlMatch) {
        const htmlContent = htmlMatch[1].trim()
        const htmlData: HtmlDashboardData = {
          type: 'html',
          htmlContent,
          timestamp: new Date().toISOString()
        }
        setLastParsedData(htmlData)
        return htmlData
      }
      
      // 2. JSON 데이터 태그 확인 (기존 방식 - 레거시 지원)
      const jsonRegex = /<gomms_data[^>]*type=["']([^"']+)["'][^>]*>([\s\S]*?)<\/gomms_data>/i
      const jsonMatch = response.match(jsonRegex)
      
      if (jsonMatch) {
        const type = jsonMatch[1] as DashboardData['type']
        const content = jsonMatch[2].trim()
        
        // JSON 파싱 시도
        let parsedJson: any
        try {
          parsedJson = JSON.parse(content)
        } catch (jsonError) {
          console.error('JSON 파싱 실패:', jsonError)
          setParseError('JSON 형식이 올바르지 않습니다')
          return null
        }
        
        // DashboardData 구조 검증
        if (!parsedJson.type || !parsedJson.timestamp || !parsedJson.data) {
          console.error('필수 필드가 없습니다:', parsedJson)
          setParseError('필수 필드(type, timestamp, data)가 없습니다')
          return null
        }
        
        const dashboardData: DashboardData = {
          type: parsedJson.type,
          timestamp: parsedJson.timestamp,
          data: parsedJson.data
        }
        
        setLastParsedData(dashboardData)
        return dashboardData
      } else {
        // 3. 시각화 태그가 없는 경우 - 텍스트 전용 응답
        console.log('시각화 태그 없음 - 텍스트 전용 응답')
        return null
      }
    } catch (error) {
      console.error('응답 파싱 중 오류:', error)
      setParseError(error instanceof Error ? error.message : '알 수 없는 오류')
      return null
    }
  }, [])

  // 응답에 시각화 요소가 있는지 확인
  const hasVisualizationContent = useCallback((response: string): boolean => {
    return /<gomms_(html|data)[^>]*>/i.test(response)
  }, [])

  // 특정 타입의 데이터만 파싱하는 헬퍼 함수들
  const parseEquipmentData = useCallback((response: string) => {
    const data = parseAgentResponse(response)
    return data?.type === 'equipment' ? data : null
  }, [parseAgentResponse])

  const parseMaintenanceData = useCallback((response: string) => {
    const data = parseAgentResponse(response)
    return data?.type === 'maintenance' ? data : null
  }, [parseAgentResponse])

  const parseOperationData = useCallback((response: string) => {
    const data = parseAgentResponse(response)
    return data?.type === 'operation' ? data : null
  }, [parseAgentResponse])

  const parseAnalysisData = useCallback((response: string) => {
    const data = parseAgentResponse(response)
    return data?.type === 'analysis' ? data : null
  }, [parseAgentResponse])

  const parseDashboardData = useCallback((response: string) => {
    const data = parseAgentResponse(response)
    return data?.type === 'dashboard' ? data : null
  }, [parseAgentResponse])

  const parseRealtimeData = useCallback((response: string) => {
    const data = parseAgentResponse(response)
    return data?.type === 'realtime' ? data : null
  }, [parseAgentResponse])

  const parseWorkflowData = useCallback((response: string) => {
    const data = parseAgentResponse(response)
    return data?.type === 'workflow' ? data : null
  }, [parseAgentResponse])

  const parseSpatialData = useCallback((response: string) => {
    const data = parseAgentResponse(response)
    return data?.type === 'spatial' ? data : null
  }, [parseAgentResponse])

  // 응답에서 일반 텍스트 부분만 추출 (XML 태그 및 미완성 태그 제외)
  const extractTextContent = useCallback((response: string): string => {
    // 1. 완료된 XML 태그들 제거
    let cleanedResponse = response
      .replace(/<gomms_data[^>]*>[\s\S]*?<\/gomms_data>/gi, '')
      .replace(/<gomms_html[^>]*>[\s\S]*?<\/gomms_html>/gi, '')
    
    // 2. 시작된 XML 태그가 있으면 그 지점부터 모든 내용 제거 (미완성 방지)
    const incompleteDataTagMatch = cleanedResponse.match(/<gomms_data[^>]*>/i)
    const incompleteHtmlTagMatch = cleanedResponse.match(/<gomms_html[^>]*>/i)
    
    if (incompleteDataTagMatch) {
      const tagStartIndex = cleanedResponse.indexOf(incompleteDataTagMatch[0])
      cleanedResponse = cleanedResponse.substring(0, tagStartIndex)
    }
    
    if (incompleteHtmlTagMatch) {
      const tagStartIndex = cleanedResponse.indexOf(incompleteHtmlTagMatch[0])
      cleanedResponse = cleanedResponse.substring(0, tagStartIndex)
    }
    
    return cleanedResponse.trim()
  }, [])

  // XML 태그가 시작되었는지 확인하는 헬퍼 함수
  const hasStartedGommsDataTag = useCallback((response: string): boolean => {
    return /<gomms_(data|html)[^>]*>/i.test(response)
  }, [])

  return {
    parseAgentResponse,
    parseEquipmentData,
    parseMaintenanceData,
    parseOperationData,
    parseAnalysisData,
    parseDashboardData,
    parseRealtimeData,
    parseWorkflowData,
    parseSpatialData,
    extractTextContent,
    hasStartedGommsDataTag,
    hasVisualizationContent,
    lastParsedData,
    parseError,
    clearError: () => setParseError(null)
  }
}