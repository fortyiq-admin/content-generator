export default function GenerateLoading() {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-80 animate-pulse rounded bg-gray-100" />
      </div>
      <div className="h-40 animate-pulse rounded-lg bg-gray-200" />
      <div className="h-12 animate-pulse rounded-lg bg-gray-200" />
    </div>
  )
}
