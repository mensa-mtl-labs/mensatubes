type Props = {
  className?: string
}

/** Animated skeleton block (pulse). */
export function Skeleton({ className = '' }: Props) {
  return (
    <div
      className={
        'animate-pulse rounded-md bg-surface-muted ' + className
      }
      aria-hidden
    />
  )
}

export function VideoCardSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      <Skeleton className="aspect-video w-full rounded-xl" />
      <div className="flex gap-3 px-0.5">
        <Skeleton className="h-9 w-9 flex-shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[75%]" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    </div>
  )
}

export function VideoListItemSkeleton() {
  return (
    <div className="flex flex-col items-start gap-3 sm:flex-row sm:gap-4" aria-hidden>
      <Skeleton className="aspect-video w-full sm:w-2/5 sm:max-w-[360px] flex-shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 space-y-3 py-1">
        <Skeleton className="h-5 w-[80%]" />
        <Skeleton className="h-4 w-1/3" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-6 rounded-full" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-[66%]" />
      </div>
    </div>
  )
}

export function VideoRowSkeleton() {
  return (
    <div className="mb-8" aria-hidden>
      <Skeleton className="mb-3 h-9 w-40" />
      <div className="ui-video-track overflow-hidden">
        {Array.from({ length: 6 }, (_, index) => <VideoCardSkeleton key={index} />)}
      </div>
    </div>
  )
}

export function ResultsListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <VideoListItemSkeleton key={i} />
      ))}
    </div>
  )
}

export function ResultsGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="ui-video-grid"
      aria-busy="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <VideoCardSkeleton key={i} />
      ))}
    </div>
  )
}
