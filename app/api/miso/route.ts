import { type NextRequest, NextResponse } from "next/server"
import { MisoApiClient } from "@/lib/miso-api"
import { cacheManager } from "@/lib/cache-manager"

const MAX_RETRIES = 3
const RETRY_DELAY = 2000 // 2초

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const parseJsonResponse = (responseText: string) => {
  try {
    // 일반 JSON 파싱 시도
    return JSON.parse(responseText)
  } catch (error) {
    // \`\`\`json으로 감싸진 경우 처리
    const jsonMatch = responseText.match(/```json\s*([\s\S]*?)\s*```/)
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1])
      } catch (innerError) {
        console.error("[v0] Failed to parse markdown-wrapped JSON:", innerError)
        throw innerError
      }
    }

    // 다른 마크다운 코드 블록 형태 처리
    const codeMatch = responseText.match(/```\s*([\s\S]*?)\s*```/)
    if (codeMatch) {
      try {
        return JSON.parse(codeMatch[1])
      } catch (innerError) {
        console.error("[v0] Failed to parse code block JSON:", innerError)
        throw innerError
      }
    }

    throw error
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { message, user = "gomms-user", conversation_id = "" } = body

    const misoClient = new MisoApiClient()

    const headers = {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    }

    const encoder = new TextEncoder()
    const stream = new TransformStream()
    const writer = stream.writable.getWriter()

    ;(async () => {
      try {
        // 사용자 메시지만 MISO API로 전송
        const misoResponse = await misoClient.chat({
          query: message,
          inputs: {},
          mode: "streaming",
          user,
          conversation_id,
          auto_gen_name: true,
        })

        const reader = misoResponse.body?.getReader()
        const decoder = new TextDecoder()

        if (!reader) {
          await writer.write(
            encoder.encode(
              `data: ${JSON.stringify({ event: "error", message: "No response body from MISO" })}\n\n`,
            ),
          )
        } else {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            const chunk = decoder.decode(value, { stream: true })
            await writer.write(encoder.encode(chunk))
          }
        }
      } catch (error) {
        await writer.write(
          encoder.encode(
            `data: ${JSON.stringify({ event: "error", message: error instanceof Error ? error.message : "Unknown error" })}\n\n`,
          ),
        )
      } finally {
        await writer.close()
      }
    })()

    return new NextResponse(stream.readable, { headers })
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "MISO API 연동 중 오류가 발생했습니다.",
      },
      { status: 500 },
    )
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get("action")

  switch (action) {
    case "stats":
      return NextResponse.json(cacheManager.getStats())
    case "clear":
      cacheManager.clear()
      return NextResponse.json({ message: "Cache cleared successfully" })
    default:
      return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  }
}
