"use client"

import { useState, useCallback, useEffect, useRef } from 'react'
import { Input } from "@/components/ui/input"
import { Send } from "lucide-react"
import Image from "next/image"
import { useDashboardParser } from '@/hooks/use-dashboard-parser'
import type { ParsedDashboardData } from '@/hooks/use-dashboard-parser'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'

interface Message {
  id: string
  type: "user" | "assistant"
  content: string
  timestamp: Date
}

interface GommsAgentChatProps {
  onDashboardDataUpdate?: (data: ParsedDashboardData | null) => void
  onDashboardLoadingChange?: (isLoading: boolean) => void
}

export function GommsAgentChat({ onDashboardDataUpdate, onDashboardLoadingChange }: GommsAgentChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [conversationId, setConversationId] = useState("")
  const [isGeneratingDashboard, setIsGeneratingDashboard] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const prevMessageCountRef = useRef<number>(0)
  
  const { parseAgentResponse, extractTextContent, hasStartedGommsDataTag, hasVisualizationContent } = useDashboardParser()

  // 완료된 XML 태그 확인 함수
  const hasCompleteVisualizationTag = (text: string): boolean => {
    return /<gomms_(data|html)[^>]*>[\s\S]*?<\/gomms_(data|html)>/i.test(text)
  }

  const sendMessage = useCallback(async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const response = await fetch("/api/miso", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage.content,
          user: "gomms-user",
          conversation_id: conversationId,
        }),
      })

      if (!response.ok) {
        throw new Error(`API 요청 실패: ${response.status}`)
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: "",
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, assistantMessage])

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let fullResponse = ""

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value)
          const lines = chunk.split("\n")

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue
            try {
              const data = JSON.parse(line.slice(6))

              // conversation_id 업데이트
              if (data.conversation_id && data.conversation_id !== conversationId) {
                setConversationId(data.conversation_id)
              }

              // 1) 워크플로 종료 시 최종 답변
              if (data.event === "workflow_finished" && data.data?.outputs?.answer) {
                const finalContent = data.data.outputs.answer as string
                fullResponse = finalContent
                
                // 시각화 태그가 있는 경우에만 대시보드 처리
                if (hasVisualizationContent(finalContent)) {
                  setIsGeneratingDashboard(false)
                  onDashboardLoadingChange?.(false)
                  
                  // 대시보드 데이터 파싱 및 업데이트
                  const dashboardData = parseAgentResponse(finalContent)
                  onDashboardDataUpdate?.(dashboardData)
                }
                
                // 텍스트 부분만 메시지에 표시
                const textContent = extractTextContent(finalContent)
                setMessages((prev) => prev.map((msg) => 
                  msg.id === assistantMessage.id ? { ...msg, content: textContent } : msg
                ))
                
                continue
              }

              // 2) 에이전트 스트리밍 메시지 (agent/chat 포맷 호환)
              if (data.event === "agent_message" && typeof data.answer === "string") {
                const delta = data.answer as string
                fullResponse += delta
                
                // 시각화 태그 감지 시 대시보드 로딩 상태 설정 (이미 true여도 중복 호출 방지)
                if (hasStartedGommsDataTag(fullResponse) && !isGeneratingDashboard) {
                  setIsGeneratingDashboard(true)
                  onDashboardLoadingChange?.(true)
                }
                
                // 완료된 시각화 태그가 있으면 로딩 완료 (state 동기화와 무관하게 즉시 해제)
                if (hasCompleteVisualizationTag(fullResponse)) {
                  setIsGeneratingDashboard(false)
                  onDashboardLoadingChange?.(false)
                  // 대시보드 데이터 파싱 및 업데이트
                  const dashboardData = parseAgentResponse(fullResponse)
                  onDashboardDataUpdate?.(dashboardData)
                }
                
                // 스트리밍 중에는 텍스트만 표시, 시각화 태그가 있으면 로딩 메시지 추가
                const textContent = extractTextContent(fullResponse)
                const displayContent = textContent
                
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantMessage.id ? { ...msg, content: displayContent } : msg,
                  ),
                )
                continue
              }

              // 3) 전체 메시지 교체
              if (data.event === "message_replace" && typeof data.answer === "string") {
                const content = data.answer as string
                fullResponse = content
                
                // 시각화 태그가 있는 경우에만 대시보드 처리
                if (hasVisualizationContent(content)) {
                  setIsGeneratingDashboard(false)
                  onDashboardLoadingChange?.(false)
                  
                  // 대시보드 데이터 파싱 및 업데이트
                  const dashboardData = parseAgentResponse(content)
                  onDashboardDataUpdate?.(dashboardData)
                }
                
                const textContent = extractTextContent(content)
                setMessages((prev) => prev.map((msg) => 
                  msg.id === assistantMessage.id ? { ...msg, content: textContent } : msg
                ))
                
                continue
              }
            } catch (e) {
              console.log("Failed to parse SSE data:", e)
            }
          }
        }
      }
    } catch (error) {
      console.error("Chat error:", error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: `오류가 발생했습니다: ${error instanceof Error ? error.message : "알 수 없는 오류"}`,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }, [input, isLoading, conversationId, parseAgentResponse, extractTextContent, hasStartedGommsDataTag, hasVisualizationContent, onDashboardDataUpdate, onDashboardLoadingChange, isGeneratingDashboard])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const handleExampleClick = (exampleText: string) => {
    setInput(exampleText)
    setTimeout(() => sendMessage(), 100)
  }

  // 새 메시지 추가/업데이트 시 자동 스크롤
  useEffect(() => {
    const behavior: ScrollBehavior = messages.length > prevMessageCountRef.current ? 'smooth' : 'auto'
    messagesEndRef.current?.scrollIntoView({ behavior, block: 'end' })
    prevMessageCountRef.current = messages.length
  }, [messages])

  // 로딩 시작 시에도 하단으로 스크롤
  useEffect(() => {
    if (isLoading) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' })
    }
  }, [isLoading])

  // 비어있는 어시스턴트 메시지가 존재하면(스트리밍 중) 글로벌 로딩 문구를 숨김
  const hasPendingAssistant = messages.some((m) => m.type === 'assistant' && !m.content)

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-white overflow-hidden">
      {/* Header */}
      <div className="px-12 py-8 flex-shrink-0">
        <h2 className="text-xl font-medium text-gray-900">GOMMS AGENT</h2>
      </div>
      
      <div className="flex-1 flex flex-col min-h-0">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-12 py-4 min-h-0">
          {messages.length === 0 && !isLoading ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="mb-8">
                <Image 
                  src="/gomms_char.png" 
                  alt="GOMMS 캐릭터" 
                  width={160} 
                  height={160} 
                  className="mx-auto mb-6"
                />
                <h3 className="text-lg font-medium text-gray-900 mb-2">안녕하세요! GOMMS AGENT입니다</h3>
                <p className="text-gray-600 font-normal">설비 관리와 정비 이력에 대해 무엇이든 물어보세요</p>
              </div>
              
              <div className="space-y-2.5 w-full max-w-md">
                <p className="text-sm text-gray-700 mb-3">예시 질문을 선택해보세요</p>
                <button 
                  onClick={() => handleExampleClick("현재 정비가 필요한 설비를 조회하고 우선순위를 정해주세요")}
                  className="w-full p-3 text-left border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
                >
                  <span className="text-gray-900 text-sm">"현재 정비가 필요한 설비를 조회하고 우선순위를 정해주세요"</span>
                </button>
                <button 
                  onClick={() => handleExampleClick("generator No.7, 8 vibration 관련 종합 분석해줘")}
                  className="w-full p-3 text-left border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
                >
                  <span className="text-gray-900 text-sm">"generator No.7, 8 vibration 관련 종합 분석해줘"</span>
                </button>
                <button 
                  onClick={() => handleExampleClick("누설·과열 등 긴급 항목 중심으로 점검 일정을 제안해줘")}
                  className="w-full p-3 text-left border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
                >
                  <span className="text-gray-900 text-sm">"누설·과열 등 긴급 항목 중심으로 점검 일정을 제안해줘"</span>
                </button>
              </div>
            </div>
          ) : (
            <div>
              {messages.map((message, index) => (
                <div key={message.id} className={`mb-8 ${index === 0 ? 'mt-0' : ''}`}>
                  {message.type === "user" && (
                    <div className="mb-6">
                      <div className="rounded-md border border-gray-200 p-3">
                        <div className="text-black text-sm leading-snug font-normal whitespace-pre-wrap">
                          {message.content}
                        </div>
                      </div>
                    </div>
                  )}
                  {message.type === "assistant" && (
                    <div>
                      <div className="text-sm font-medium text-gray-600 mb-3">GOMMS AGENT</div>
                      {message.content ? (
                        <div className="text-black text-base leading-relaxed font-normal break-words">
                          <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}
                            components={{
                              ul: ({ node, ...props }) => (
                                <ul className="list-disc pl-5 space-y-1" {...props} />
                              ),
                              ol: ({ node, ...props }) => (
                                <ol className="list-decimal pl-5 space-y-1" {...props} />
                              ),
                              li: ({ node, ...props }) => (
                                <li className="marker:text-gray-500" {...props} />
                              ),
                              p: ({ node, ...props }) => (
                                <p className="mb-2 last:mb-0" {...props} />
                              ),
                              strong: ({ node, ...props }) => (
                                <strong className="font-semibold" {...props} />
                              )
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <div className="flex items-center text-gray-500">
                          <span>응답을 생성하고 있습니다...</span>
                        </div>
                      )}
                      {/* Dashboard streaming indicator for the latest assistant message */}
                      {index === messages.length - 1 && isGeneratingDashboard && (
                        <div className="mt-2 inline-flex items-center gap-2 text-xs text-gray-600 bg-gray-100 border border-gray-200 rounded-full px-2.5 py-1">
                          <span className="inline-block h-3 w-3 rounded-full border-2 border-gray-300 border-t-gray-600 animate-spin" aria-hidden="true"></span>
                          <span>대시보드를 생성 중</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {isLoading && !hasPendingAssistant && (
                <div className="mb-6">
                  <div className="text-xs text-gray-600 mb-2">GOMMS AGENT</div>
                  <div className="text-gray-500 text-sm">응답을 생성하고 있습니다...</div>
                </div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} className="h-0" aria-hidden="true" />
        </div>

        {/* Input */}
        <div className="px-12 py-8 bg-white flex-shrink-0">
          <div className="relative">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="설비에 대해 무엇이든 물어보세요..."
              disabled={isLoading}
              className="w-full text-base py-4 px-0 border-0 border-b border-gray-200 rounded-none bg-transparent focus:border-gray-900 focus:ring-0 placeholder-gray-400 font-normal"
            />
            <button 
              onClick={sendMessage} 
              disabled={!input.trim() || isLoading}
              className="absolute right-0 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-900 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}