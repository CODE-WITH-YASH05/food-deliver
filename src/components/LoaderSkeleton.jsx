import React from 'react'

const LoaderSkeleton = () => {
  return (
    <div className="bg-surface-container rounded-3xl overflow-hidden animate-pulse">
      <div className="h-56 bg-surface-container-high" />
      <div className="p-6 space-y-3">
        <div className="h-6 bg-surface-container-high rounded w-3/4" />
        <div className="h-4 bg-surface-container-high rounded w-1/2" />
        <div className="flex gap-2">
          <div className="h-6 bg-surface-container-high rounded-full w-16" />
          <div className="h-6 bg-surface-container-high rounded-full w-16" />
        </div>
      </div>
    </div>
  )
}

export default LoaderSkeleton