import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { isAdmin } from '@/lib/admin'
import { config } from '@/lib/config'
import type { Database } from '@/types/database'

export async function POST(request: Request) {
  const cookieStore = await cookies()
  const supabase = createServerClient<Database>(
    config.supabase.url,
    config.supabase.anonKey,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.email || !isAdmin(user.email)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { email, voice_guide_notion_id } = await request.json()
  if (!email || typeof email !== 'string') {
    return NextResponse.json({ error: 'Email is required' }, { status: 400 })
  }

  const adminClient = createServiceClient<Database>(
    config.supabase.url,
    config.supabase.serviceRoleKey
  )

  // Send invite — this creates the auth.users row
  const { data: invited, error } = await adminClient.auth.admin.inviteUserByEmail(email)
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Pre-insert the public.users row with the voice guide so it's ready before they log in
  if (invited?.user?.id) {
    await adminClient.from('users').upsert({
      id: invited.user.id,
      email,
      voice_guide_notion_id: voice_guide_notion_id ?? null,
    }, { onConflict: 'id' })
  }

  return NextResponse.json({ success: true })
}
