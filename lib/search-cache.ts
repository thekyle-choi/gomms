interface SearchCacheItem {
  id: string
  query: string
  timestamp: number
  result: any
}

class SearchCacheManager {
  private static instance: SearchCacheManager
  private cache: Map<string, SearchCacheItem> = new Map()
  private maxItems = 10

  static getInstance(): SearchCacheManager {
    if (!SearchCacheManager.instance) {
      SearchCacheManager.instance = new SearchCacheManager()
    }
    return SearchCacheManager.instance
  }

  private generateId(query: string): string {
    return `search_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  saveSearch(query: string, result: any): string {
    const id = this.generateId(query)
    const item: SearchCacheItem = {
      id,
      query,
      timestamp: Date.now(),
      result,
    }

    this.cache.set(id, item)

    // 최대 개수 초과시 가장 오래된 항목 제거
    if (this.cache.size > this.maxItems) {
      const oldestKey = Array.from(this.cache.keys())[0]
      this.cache.delete(oldestKey)
    }

    return id
  }

  getSearch(id: string): SearchCacheItem | null {
    return this.cache.get(id) || null
  }

  getRecentSearches(): SearchCacheItem[] {
    return Array.from(this.cache.values())
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, this.maxItems)
  }

  clearCache(): void {
    this.cache.clear()
  }
}

export const searchCache = SearchCacheManager.getInstance()
