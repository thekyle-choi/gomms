"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { MessageSquare, Trash2, Plus, Calendar } from "lucide-react"
import { chatHistoryManager, type ChatSession } from "@/lib/chat-history"
import { formatDistanceToNow } from "date-fns"
import { ko } from "date-fns/locale"

interface ChatHistorySidebarProps {
  currentSessionId?: string
  onSessionSelect: (session: ChatSession) => void
  onNewChat: () => void
}

export function ChatHistorySidebar({ currentSessionId, onSessionSelect, onNewChat }: ChatHistorySidebarProps) {
  const [sessions, setSessions] = useState<ChatSession[]>([])

  useEffect(() => {
    loadSessions()
  }, [])

  const loadSessions = () => {
    const allSessions = chatHistoryManager.getAllSessions()
    setSessions(allSessions)
  }

  const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm("이 대화를 삭제하시겠습니까?")) {
      chatHistoryManager.deleteSession(sessionId)
      loadSessions()

      // 현재 선택된 세션이 삭제된 경우 새 채팅 시작
      if (currentSessionId === sessionId) {
        onNewChat()
      }
    }
  }

  const handleClearAll = () => {
    if (confirm("모든 채팅 기록을 삭제하시겠습니까?")) {
      chatHistoryManager.clearAllHistory()
      setSessions([])
      onNewChat()
    }
  }

  return (
    <Card className="h-[600px] w-80 flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">채팅 기록</CardTitle>
          <Button onClick={onNewChat} size="sm" variant="outline">
            <Plus className="h-4 w-4 mr-1" />새 대화
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-3 p-3">
        <ScrollArea className="flex-1">
          <div className="space-y-2">
            {sessions.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>저장된 대화가 없습니다</p>
              </div>
            ) : (
              sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => onSessionSelect(session)}
                  className={`p-3 rounded-lg cursor-pointer transition-colors group ${
                    currentSessionId === session.id
                      ? "bg-blue-50 border border-blue-200"
                      : "bg-gray-50 hover:bg-gray-100"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate mb-1">{session.title}</h4>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar className="h-3 w-3" />
                        <span>
                          {formatDistanceToNow(session.updatedAt, {
                            addSuffix: true,
                            locale: ko,
                          })}
                        </span>
                        <span>•</span>
                        <span>{session.messages.length}개 메시지</span>
                      </div>
                    </div>
                    <Button
                      onClick={(e) => handleDeleteSession(session.id, e)}
                      size="sm"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 h-auto"
                    >
                      <Trash2 className="h-3 w-3 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        {sessions.length > 0 && (
          <>
            <Separator />
            <Button
              onClick={handleClearAll}
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700 bg-transparent"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              전체 삭제
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  )
}
