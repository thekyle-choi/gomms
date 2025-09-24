import { Header } from "@/components/layout/header"
import { ChatInterface } from "@/components/miso/chat-interface"

export default function MisoChatPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="container mx-auto py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">MISO AI 어시스턴트</h1>
            <p className="text-gray-600 mt-2">설비 관리와 관련된 질문을 하시면 AI가 도움을 드립니다.</p>
          </div>
          <ChatInterface />
        </div>
      </div>
    </div>
  )
}
