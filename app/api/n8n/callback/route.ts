import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import type { Database, GenerationStatus, TwitterThread } from '@/types/database'

// Use service role to bypass RLS — this is a server-to-server callback
function getServiceClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

type CallbackBody = {
  generationId: string
  status: GenerationStatus
  transcript?: string
  blog_output?: string
  twitter_output?: TwitterThread
  linkedin_output?: string
  score?: number
  error_message?: string
}

export async function POST(request: NextRequest) {
  // Verify secret
  const secret = process.env.N8N_WEBHOOK_SECRET
  if (secret) {
    const auth = request.headers.get('authorization')
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }

  let body: CallbackBody
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { generationId, status, transcript, blog_output, twitter_output, linkedin_output, score, error_message } = body

  if (!generationId || !status) {
    return NextResponse.json({ error: 'Missing generationId or status' }, { status: 400 })
  }

  const supabase = getServiceClient()

  const now = new Date().toISOString()

  type GenerationUpdate = Database['public']['Tables']['generations']['Update']
  const updates: GenerationUpdate = { status }

  if (transcript !== undefined) updates.transcript = transcript
  if (blog_output !== undefined) updates.blog_output = blog_output
  if (twitter_output !== undefined) updates.twitter_output = twitter_output
  if (linkedin_output !== undefined) updates.linkedin_output = linkedin_output
  if (score !== undefined) updates.score = score
  if (error_message !== undefined) updates.error_message = error_message

  if (status === 'transcribing') updates.transcription_started_at = now
  if (status === 'generating') {
    updates.transcription_completed_at = now
    updates.generation_started_at = now
  }
  if (status === 'completed' || status === 'failed') updates.generation_completed_at = now

  const { error } = await supabase
    .from('generations')
    .update(updates)
    .eq('id', generationId)

  if (error) {
    console.error('Supabase update error:', error)
    return NextResponse.json({ error: 'DB update failed' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
