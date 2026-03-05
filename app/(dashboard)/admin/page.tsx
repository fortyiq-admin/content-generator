import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { isAdmin } from '@/lib/admin'
import { config } from '@/lib/config'
import { AdminUsersTable } from '@/components/admin/admin-users-table'
import { AdminInviteForm } from '@/components/admin/admin-invite-form'
import type { Database } from '@/types/database'

export default async function AdminPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user?.email || !isAdmin(user.email)) {
    redirect('/dashboard')
  }

  const adminClient = createServiceClient<Database>(
    config.supabase.url,
    config.supabase.serviceRoleKey
  )

  const { data: users } = await adminClient
    .from('users')
    .select('id, email, full_name, avatar_url, voice_guide_notion_id, created_at')
    .order('created_at', { ascending: false }) as { data: Array<{
      id: string
      email: string
      full_name: string | null
      avatar_url: string | null
      voice_guide_notion_id: string | null
      created_at: string
    }> | null }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin</h1>
        <p className="mt-1 text-sm text-gray-500">Invite clients and manage their voice guides.</p>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-sm font-semibold text-gray-700">Invite Client</h2>
        <AdminInviteForm />
      </div>

      <div className="rounded-lg border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-sm font-semibold text-gray-700">Users</h2>
        </div>
        <AdminUsersTable users={users ?? []} />
      </div>
    </div>
  )
}
