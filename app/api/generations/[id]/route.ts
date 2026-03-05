import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { deleteAudioFile } from '@/lib/supabase/storage-server'

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Fetch to verify ownership and get file path
  const { data: generation } = await supabase
    .from('generations')
    .select('id, audio_file_path, user_id')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single() as { data: { id: string; audio_file_path: string; user_id: string } | null }

  if (!generation) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Delete storage file
  try {
    await deleteAudioFile(generation.audio_file_path)
  } catch (err) {
    console.error('Storage delete error (continuing):', err)
  }

  // Delete DB record
  const { error } = await supabase
    .from('generations')
    .delete()
    .eq('id', params.id)

  if (error) {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
