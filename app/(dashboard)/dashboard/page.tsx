import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { Generation } from '@/types/database'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: generations } = await supabase
    .from('generations')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(5) as { data: Generation[] | null }

  const { count: totalCount } = await supabase
    .from('generations')
    .select('*', { count: 'exact', head: true })

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
  const { count: monthCount } = await supabase
    .from('generations')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', startOfMonth)

  const { data: scoreData } = await supabase
    .from('generations')
    .select('score')
    .eq('status', 'completed')
    .not('score', 'is', null) as { data: { score: number }[] | null }

  const avgScore = scoreData && scoreData.length > 0
    ? Math.round(scoreData.reduce((sum, g) => sum + (g.score ?? 0), 0) / scoreData.length)
    : null

  const firstName = user?.user_metadata?.full_name?.split(' ')[0] ?? 'there'

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {firstName}</h1>
        <p className="mt-1 text-sm text-gray-500">Here&apos;s an overview of your content generations.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Generations" value={totalCount ?? 0} />
        <StatCard label="This Month" value={monthCount ?? 0} />
        <StatCard label="Avg Score" value={avgScore !== null ? `${avgScore}/100` : '—'} />
      </div>

      {/* Recent generations */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Generations</h2>
          <Link href="/history" className="text-sm text-blue-600 hover:underline">
            View all
          </Link>
        </div>

        {!generations || generations.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 p-10 text-center">
            <p className="text-sm text-gray-500">No generations yet.</p>
            <Link
              href="/generate"
              className="mt-3 inline-block rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              Create your first one
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
            {generations.map((gen: Generation) => (
              <Link
                key={gen.id}
                href={`/generation/${gen.id}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-gray-900">{gen.audio_file_name}</p>
                  <p className="text-xs text-gray-500">{new Date(gen.created_at).toLocaleDateString()}</p>
                </div>
                <StatusBadge status={gen.status} />
              </Link>
            ))}
          </div>
        )}

        {generations && generations.length > 0 && (
          <div className="mt-4 text-center">
            <Link
              href="/generate"
              className="inline-block rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              New Generation
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: Generation['status'] }) {
  const styles: Record<Generation['status'], string> = {
    pending:      'bg-gray-100 text-gray-600',
    transcribing: 'bg-yellow-100 text-yellow-700',
    generating:   'bg-blue-100 text-blue-700',
    completed:    'bg-green-100 text-green-700',
    failed:       'bg-red-100 text-red-700',
  }
  return (
    <span className={`ml-4 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  )
}
