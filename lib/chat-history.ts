export interface ChatSession {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}

export interface Message {
  id: string
  type: "user" | "assistant"
  content: string
  timestamp: Date
}

class ChatHistoryManager {
  private readonly STORAGE_KEY = "gomms-chat-history"
  private readonly MAX_SESSIONS = 50

  // 모든 채팅 세션 가져오기
  getAllSessions(): ChatSession[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY)
      if (!stored) return []

      const sessions = JSON.parse(stored)
      return sessions.map((session: any) => ({
        ...session,
        createdAt: new Date(session.createdAt),
        updatedAt: new Date(session.updatedAt),
        messages: session.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        })),
      }))
    } catch (error) {
      console.error("[v0] Failed to load chat history:", error)
      return []
    }
  }

  // 새 채팅 세션 생성
  createSession(firstMessage?: Message): ChatSession {
    const session: ChatSession = {
      id: Date.now().toString(),
      title: firstMessage ? this.generateTitle(firstMessage.content) : "새 대화",
      messages: firstMessage ? [firstMessage] : [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    this.saveSession(session)
    return session
  }

  // 채팅 세션 저장
  saveSession(session: ChatSession): void {
    try {
      const sessions = this.getAllSessions()
      const existingIndex = sessions.findIndex((s) => s.id === session.id)

      if (existingIndex >= 0) {
        sessions[existingIndex] = { ...session, updatedAt: new Date() }
      } else {
        sessions.unshift(session)
      }

      // 최대 세션 수 제한
      if (sessions.length > this.MAX_SESSIONS) {
        sessions.splice(this.MAX_SESSIONS)
      }

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(sessions))
    } catch (error) {
      console.error("[v0] Failed to save chat session:", error)
    }
  }

  // 특정 세션 가져오기
  getSession(sessionId: string): ChatSession | null {
    const sessions = this.getAllSessions()
    return sessions.find((s) => s.id === sessionId) || null
  }

  // 세션 삭제
  deleteSession(sessionId: string): void {
    try {
      const sessions = this.getAllSessions().filter((s) => s.id !== sessionId)
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(sessions))
    } catch (error) {
      console.error("[v0] Failed to delete chat session:", error)
    }
  }

  // 메시지 추가
  addMessage(sessionId: string, message: Message): void {
    const session = this.getSession(sessionId)
    if (session) {
      session.messages.push(message)
      this.saveSession(session)
    }
  }

  // 제목 자동 생성
  private generateTitle(content: string): string {
    const maxLength = 30
    const cleaned = content.trim().replace(/\n/g, " ")
    return cleaned.length > maxLength ? cleaned.substring(0, maxLength) + "..." : cleaned
  }

  // 전체 히스토리 삭제
  clearAllHistory(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY)
    } catch (error) {
      console.error("[v0] Failed to clear chat history:", error)
    }
  }
}

export const chatHistoryManager = new ChatHistoryManager()
