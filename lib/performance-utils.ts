export class PerformanceTracker {
  private static instance: PerformanceTracker
  private metrics: Map<string, number[]> = new Map()

  static getInstance(): PerformanceTracker {
    if (!PerformanceTracker.instance) {
      PerformanceTracker.instance = new PerformanceTracker()
    }
    return PerformanceTracker.instance
  }

  startTimer(label: string): () => void {
    const startTime = performance.now()

    return () => {
      const endTime = performance.now()
      const duration = endTime - startTime

      if (!this.metrics.has(label)) {
        this.metrics.set(label, [])
      }

      const measurements = this.metrics.get(label)!
      measurements.push(duration)

      // 최근 10개 측정값만 유지
      if (measurements.length > 10) {
        measurements.shift()
      }

      console.log(`[v0] Performance: ${label} took ${duration.toFixed(2)}ms`)
    }
  }

  getAverageTime(label: string): number {
    const measurements = this.metrics.get(label)
    if (!measurements || measurements.length === 0) return 0

    return measurements.reduce((sum, time) => sum + time, 0) / measurements.length
  }

  getAllMetrics(): Record<string, number> {
    const result: Record<string, number> = {}

    for (const [label, measurements] of this.metrics.entries()) {
      result[label] = this.getAverageTime(label)
    }

    return result
  }
}

// 차트 데이터 최적화를 위한 데이터 샘플링
export function sampleData<T>(data: T[], maxPoints = 100): T[] {
  if (data.length <= maxPoints) return data

  const step = Math.ceil(data.length / maxPoints)
  return data.filter((_, index) => index % step === 0)
}

// 메모이제이션을 위한 캐시 유틸리티
export class DataCache {
  private static cache: Map<string, { data: any; timestamp: number }> = new Map()
  private static readonly CACHE_DURATION = 5 * 60 * 1000 // 5분

  static set(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    })
  }

  static get(key: string): any | null {
    const cached = this.cache.get(key)

    if (!cached) return null

    const isExpired = Date.now() - cached.timestamp > this.CACHE_DURATION
    if (isExpired) {
      this.cache.delete(key)
      return null
    }

    return cached.data
  }

  static clear(): void {
    this.cache.clear()
  }
}
