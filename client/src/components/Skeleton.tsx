interface SkeletonProps {
  className?: string
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-uganda-light-grey ${className}`}
    />
  )
}

export function LearnPathSkeleton() {
  return (
    <div className="min-h-screen bg-uganda-white">
      <div className="border-b-2 border-uganda-light-grey px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-6 w-24" />
        </div>
      </div>
      <div className="mx-auto max-w-2xl px-4 py-6">
        <Skeleton className="mb-4 h-28 w-full rounded-2xl" />
        <div className="flex flex-col items-center gap-2 py-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center">
              <Skeleton className="h-16 w-16 rounded-full" />
              {i < 3 && <Skeleton className="h-8 w-1" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function PhrasebookSkeleton() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-4">
      <Skeleton className="mb-3 h-12 w-full rounded-xl" />
      <div className="mb-4 flex gap-2">
        <Skeleton className="h-10 flex-1 rounded-lg" />
        <Skeleton className="h-10 flex-1 rounded-lg" />
      </div>
      <div className="flex flex-col gap-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    </div>
  )
}

export function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-6 flex flex-col items-center">
        <Skeleton className="mb-3 h-20 w-20 rounded-full" />
        <Skeleton className="mb-3 h-8 w-32" />
        <Skeleton className="h-8 w-48 rounded-full" />
      </div>
      <div className="mb-6 grid grid-cols-4 gap-2">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-20 rounded-xl" />
        ))}
      </div>
      <Skeleton className="mb-6 h-24 w-full rounded-2xl" />
      <Skeleton className="h-32 w-full rounded-2xl" />
    </div>
  )
}
