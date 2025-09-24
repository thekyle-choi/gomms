// MISO API 응답 캐싱을 위한 캐시 매니저
interface CacheEntry {
  data: any
  timestamp: number
  ttl: number // Time to live in milliseconds
}

class CacheManager {
  private cache = new Map<string, CacheEntry>()
  private readonly defaultTTL = 5 * 60 * 1000 // 5분

  private generateKey(prompt: string): string {
    // 간단한 해시 함수로 더 정확한 키 생성
    let hash = 0
    for (let i = 0; i < prompt.length; i++) {
      const char = prompt.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash // 32bit 정수로 변환
    }

    // 해시값을 16진수로 변환하고 절댓값 사용
    const hashString = Math.abs(hash).toString(16)

    // 원본 텍스트의 길이와 첫 10글자도 포함하여 더 고유한 키 생성
    const prefix = prompt.substring(0, 10).replace(/[^a-zA-Z0-9가-힣]/g, "")
    return `${prefix}_${hashString}_${prompt.length}`
  }

  // 캐시에서 데이터 조회
  get(prompt: string): any | null {
    const key = this.generateKey(prompt)
    const entry = this.cache.get(key)

    if (!entry) return null

    // TTL 확인
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return null
    }

    console.log("[v0] Cache hit for prompt:", prompt.substring(0, 50) + "...")
    return entry.data
  }

  // 캐시에 데이터 저장
  set(prompt: string, data: any, ttl?: number): void {
    const key = this.generateKey(prompt)
    const entry: CacheEntry = {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.defaultTTL,
    }

    this.cache.set(key, entry)
    console.log("[v0] Cached response for prompt:", prompt.substring(0, 50) + "...")

    // 캐시 크기 제한 (최대 100개 항목)
    if (this.cache.size > 100) {
      const oldestKey = this.cache.keys().next().value
      this.cache.delete(oldestKey)
    }
  }

  // 만료된 캐시 정리
  cleanup(): void {
    const now = Date.now()
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key)
      }
    }
  }

  // 캐시 통계
  getStats() {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.entries()).map(([key, entry]) => ({
        key,
        age: Date.now() - entry.timestamp,
        ttl: entry.ttl,
      })),
    }
  }

  // 캐시 초기화
  clear(): void {
    this.cache.clear()
    console.log("[v0] Cache cleared")
  }
}

export const cacheManager = new CacheManager()

// 주기적 캐시 정리 (10분마다)
if (typeof window !== "undefined") {
  setInterval(
    () => {
      cacheManager.cleanup()
    },
    10 * 60 * 1000,
  )
}
