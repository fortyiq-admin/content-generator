export default function HistoryLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-8 w-24 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-36 animate-pulse rounded bg-gray-100" />
        </div>
        <div className="h-9 w-36 animate-pulse rounded-md bg-gray-200" />
      </div>
      <div className="h-9 w-80 animate-pulse rounded-md bg-gray-200" />
      <div className="overflow-hidden rounded-lg border border-gray-200">
        <div className="h-10 animate-pulse bg-gray-100" />
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="h-14 animate-pulse border-t border-gray-100 bg-white" />
        ))}
      </div>
    </div>
  )
}
