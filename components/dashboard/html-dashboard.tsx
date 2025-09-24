"use client"

import { useEffect, useRef, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import type { HtmlDashboardData } from '@/hooks/use-dashboard-parser'

interface HtmlDashboardProps {
  data: HtmlDashboardData
}

export function HtmlDashboard({ data }: HtmlDashboardProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    if (!iframeRef.current || !data.htmlContent) return

    setIsLoading(true)
    setHasError(false)

    try {
      const iframe = iframeRef.current
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document

      if (!iframeDoc) {
        setHasError(true)
        setIsLoading(false)
        return
      }

      // iframe에 Tailwind CDN과 함께 HTML 문서 구성하여 작성
      const tailwindCdn = '<script src="https://cdn.tailwindcss.com"></script>'
      const doc = `<!DOCTYPE html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${tailwindCdn}
    <style>html, body, #root { height: 100%; } body { background: transparent; }</style>
  </head>
  <body>
    <div id="root">${data.htmlContent}</div>
  </body>
</html>`

      iframeDoc.open()
      iframeDoc.write(doc)
      iframeDoc.close()

      // iframe 로딩 완료 대기
      const handleLoad = () => {
        setIsLoading(false)
        // CSS로 높이 처리하므로 별도 높이 계산 불필요
      }

      iframe.addEventListener('load', handleLoad)
      
      // 즉시 로드된 경우
      if (iframe.contentDocument?.readyState === 'complete') {
        handleLoad()
      }

      return () => {
        iframe.removeEventListener('load', handleLoad)
      }
    } catch (error) {
      console.error('HTML 렌더링 오류:', error)
      setHasError(true)
      setIsLoading(false)
    }
  }, [data.htmlContent])

  if (hasError) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            HTML 렌더링 오류
          </h3>
          <p className="text-gray-600">
            대시보드를 표시할 수 없습니다. 다시 시도해주세요.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-50 relative">
      {isLoading && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">대시보드 생성 중...</p>
          </div>
        </div>
      )}
      
      <iframe
        ref={iframeRef}
        className="w-full h-full border-0 bg-transparent"
        sandbox="allow-same-origin allow-scripts"
        title="GOMMS Dashboard"
      />
    </div>
  )
}