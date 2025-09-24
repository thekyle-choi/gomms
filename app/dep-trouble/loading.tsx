"use client"

export default function Loading() {
  return (
    <div className="p-6">
      <div className="h-6 w-40 bg-gray-100 animate-pulse rounded mb-4" />
      <div className="h-10 w-full bg-gray-100 animate-pulse rounded" />
      <div className="mt-6 space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-14 w-full bg-gray-100 animate-pulse rounded" />
        ))}
      </div>
    </div>
  )
}




