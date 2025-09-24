"use client"

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Wrench, 
  Wifi,
  WifiOff,
  Search,
  Filter
} from "lucide-react"
import { cn } from '@/lib/utils'

interface StatusGridItem {
  id: string
  name: string
  status: 'online' | 'offline' | 'warning' | 'error' | 'maintenance'
  lastUpdate?: string
  value?: number
  unit?: string
  location?: string
  type?: string
}

interface StatusGridProps {
  items: StatusGridItem[]
  columns?: number
  groupBy?: string
  sortBy?: 'name' | 'status' | 'lastUpdate' | 'value'
  showLastUpdate?: boolean
  showSearch?: boolean
  showFilters?: boolean
  title?: string
  onItemClick?: (item: StatusGridItem) => void
  className?: string
}

export function StatusGrid({
  items,
  columns = 4,
  groupBy,
  sortBy = 'name',
  showLastUpdate = true,
  showSearch = true,
  showFilters = true,
  title = "설비 상태",
  onItemClick,
  className
}: StatusGridProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />
      case 'maintenance':
        return <Wrench className="h-4 w-4 text-blue-500" />
      case 'offline':
        return <WifiOff className="h-4 w-4 text-gray-500" />
      default:
        return <Wifi className="h-4 w-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'border-green-200 bg-green-50 hover:bg-green-100'
      case 'warning':
        return 'border-yellow-200 bg-yellow-50 hover:bg-yellow-100'
      case 'error':
        return 'border-red-200 bg-red-50 hover:bg-red-100'
      case 'maintenance':
        return 'border-blue-200 bg-blue-50 hover:bg-blue-100'
      case 'offline':
        return 'border-gray-200 bg-gray-50 hover:bg-gray-100'
      default:
        return 'border-gray-200 bg-white hover:bg-gray-50'
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      online: { label: '온라인', variant: 'default' as const, className: 'bg-green-100 text-green-800 border-green-300' },
      warning: { label: '경고', variant: 'outline' as const, className: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
      error: { label: '오류', variant: 'destructive' as const, className: 'bg-red-100 text-red-800 border-red-300' },
      maintenance: { label: '정비중', variant: 'outline' as const, className: 'bg-blue-100 text-blue-800 border-blue-300' },
      offline: { label: '오프라인', variant: 'outline' as const, className: 'bg-gray-100 text-gray-800 border-gray-300' }
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.offline
    
    return (
      <Badge variant={config.variant} className={cn("text-xs", config.className)}>
        {config.label}
      </Badge>
    )
  }

  // Filter and sort items
  const filteredAndSortedItems = useMemo(() => {
    let filtered = items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.id.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter
      const matchesType = typeFilter === 'all' || item.type === typeFilter
      
      return matchesSearch && matchesStatus && matchesType
    })

    // Sort items
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'status':
          return a.status.localeCompare(b.status)
        case 'lastUpdate':
          if (!a.lastUpdate || !b.lastUpdate) return 0
          return new Date(b.lastUpdate).getTime() - new Date(a.lastUpdate).getTime()
        case 'value':
          return (b.value || 0) - (a.value || 0)
        default:
          return 0
      }
    })

    return filtered
  }, [items, searchTerm, statusFilter, typeFilter, sortBy])

  // Group items if groupBy is specified
  const groupedItems = useMemo(() => {
    if (!groupBy) return { all: filteredAndSortedItems }

    return filteredAndSortedItems.reduce((groups, item) => {
      const key = item[groupBy as keyof StatusGridItem] as string || 'Unknown'
      if (!groups[key]) groups[key] = []
      groups[key].push(item)
      return groups
    }, {} as Record<string, StatusGridItem[]>)
  }, [filteredAndSortedItems, groupBy])

  // Get unique types for filter
  const uniqueTypes = Array.from(new Set(items.map(item => item.type).filter(Boolean)))
  const uniqueStatuses = Array.from(new Set(items.map(item => item.status)))

  // Status summary
  const statusSummary = items.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const StatusGridCard = ({ item }: { item: StatusGridItem }) => (
    <Card 
      className={cn(
        "transition-all duration-200 cursor-pointer hover:shadow-md border",
        getStatusColor(item.status)
      )}
      onClick={() => onItemClick?.(item)}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center space-x-2">
            {getStatusIcon(item.status)}
            <h3 className="font-medium text-gray-900 text-sm truncate flex-1">
              {item.name}
            </h3>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">ID: {item.id}</span>
            {getStatusBadge(item.status)}
          </div>

          {item.value !== undefined && (
            <div className="text-lg font-bold text-gray-900">
              {item.value.toFixed(1)}
              {item.unit && <span className="text-sm text-gray-500 ml-1">{item.unit}</span>}
            </div>
          )}

          {item.location && (
            <div className="text-xs text-gray-500">
              📍 {item.location}
            </div>
          )}

          {showLastUpdate && item.lastUpdate && (
            <div className="text-xs text-gray-500">
              마지막 업데이트: {new Date(item.lastUpdate).toLocaleString('ko-KR', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium">{title}</CardTitle>
          <div className="text-sm text-gray-500">
            총 {items.length}개 설비
          </div>
        </div>

        {/* Status Summary */}
        <div className="flex flex-wrap gap-3 text-sm">
          {Object.entries(statusSummary).map(([status, count]) => (
            <div key={status} className="flex items-center space-x-1">
              {getStatusIcon(status)}
              <span>{getStatusBadge(status).props.children} {count}</span>
            </div>
          ))}
        </div>

        {/* Filters and Search */}
        {(showSearch || showFilters) && (
          <div className="flex flex-wrap gap-3">
            {showSearch && (
              <div className="relative flex-1 min-w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="설비명 또는 ID로 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            )}

            {showFilters && (
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="상태 필터" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">모든 상태</SelectItem>
                    {uniqueStatuses.map(status => (
                      <SelectItem key={status} value={status}>
                        {getStatusBadge(status).props.children}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {uniqueTypes.length > 0 && (
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="유형 필터" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">모든 유형</SelectItem>
                      {uniqueTypes.map(type => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}
          </div>
        )}
      </CardHeader>

      <CardContent>
        {Object.entries(groupedItems).map(([groupName, groupItems]) => (
          <div key={groupName} className="space-y-4">
            {groupBy && (
              <h3 className="text-lg font-medium text-gray-900 border-b pb-2">
                {groupName} ({groupItems.length})
              </h3>
            )}
            
            <div 
              className="grid gap-4"
              style={{ 
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                gridAutoRows: 'min-content'
              }}
            >
              {groupItems.map(item => (
                <StatusGridCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        ))}

        {filteredAndSortedItems.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Filter className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>조건에 맞는 설비를 찾을 수 없습니다.</p>
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-2"
              onClick={() => {
                setSearchTerm('')
                setStatusFilter('all')
                setTypeFilter('all')
              }}
            >
              필터 초기화
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}