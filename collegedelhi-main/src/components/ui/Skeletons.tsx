"use client"

// Lightweight Tailwind skeletons (no extra dependency). API matches the subset the college pages use.
import { cn } from "@/lib/utils"

function Bar({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded bg-gray-200", className)} />
}

/** Matches the CollegeCard silhouette. */
export function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden h-full">
      <Bar className="h-28 rounded-none" />
      <div className="p-4 space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <Bar className="h-12 rounded-xl" />
          <Bar className="h-12 rounded-xl" />
        </div>
        <Bar className="h-4 w-3/4" />
        <div className="flex gap-1.5">
          <Bar className="h-5 w-16 rounded-full" />
          <Bar className="h-5 w-12 rounded-full" />
        </div>
      </div>
    </div>
  )
}

export function RowSkeleton() {
  return (
    <div className="flex items-center gap-3 py-2">
      <Bar className="h-4 w-1/3" />
      <Bar className="h-4 flex-1" />
      <Bar className="h-4 w-16" />
    </div>
  )
}

export function SkeletonList({ of: Item, count = 3 }: { of: React.ComponentType; count?: number }) {
  return (
    <div>
      {Array.from({ length: count }).map((_, i) => <Item key={i} />)}
    </div>
  )
}

/** Matches the exam list card silhouette. */
export function ExamCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <Bar className="h-1 rounded-none" />
      <div className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-2">
            <Bar className="h-5 w-1/2" />
            <Bar className="h-3 w-2/5" />
          </div>
          <Bar className="h-5 w-14 rounded-full" />
        </div>
        <Bar className="h-3 w-full" />
        <Bar className="h-3 w-4/5" />
        <div className="grid grid-cols-3 gap-2">
          <Bar className="h-11 rounded-xl" />
          <Bar className="h-11 rounded-xl" />
          <Bar className="h-11 rounded-xl" />
        </div>
      </div>
    </div>
  )
}

/** "Load more" button with a shown/total counter. */
export function LoadMoreButton({
  onClick, shown, total, label = "items",
}: { onClick: () => void; shown: number; total: number; label?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 pt-6">
      <button
        onClick={onClick}
        className="px-8 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm shadow-lg shadow-orange-200/50 transition-colors"
      >
        Load more {label}
      </button>
      <p className="text-xs text-gray-400">Showing {shown} of {total}</p>
    </div>
  )
}
