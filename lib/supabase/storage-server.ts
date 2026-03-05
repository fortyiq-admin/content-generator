import { createClient } from '@/lib/supabase/server'

const BUCKET = 'audio-files'

// Server-side only: uses next/headers via server client
export async function deleteAudioFile(path: string) {
  const supabase = createClient()
  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error) throw error
}
