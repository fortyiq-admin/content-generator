import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { triggerGeneration } from '@/lib/n8n/trigger'

export async function POST(request: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { generationId, audioFilePath, userId } = body

  if (!generationId || !audioFilePath || !userId) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  // Verify the generation belongs to the authenticated user
  const { data: generation } = await supabase
    .from('generations')
    .select('id')
    .eq('id', generationId)
    .eq('user_id', user.id)
    .single()

  if (!generation) {
    return NextResponse.json({ error: 'Generation not found' }, { status: 404 })
  }

  // Fetch the user's voice guide notion ID
  const { data: userRow } = await supabase
    .from('users')
    .select('voice_guide_notion_id')
    .eq('id', user.id)
    .single()

  const voiceGuideNotionId = userRow?.voice_guide_notion_id ?? null

  try {
    await triggerGeneration({ generationId, audioFilePath, userId, voiceGuideNotionId })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('n8n trigger error:', err)
    return NextResponse.json({ error: 'Failed to trigger generation' }, { status: 500 })
  }
}
