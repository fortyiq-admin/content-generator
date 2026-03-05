'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { AudioUploader } from '@/components/upload/audio-uploader'
import { uploadAudioFile } from '@/lib/supabase/storage'
import { createClient } from '@/lib/supabase/client'
import type { Generation } from '@/types/database'

export function GenerateForm() {
  const [file, setFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) return

    setSubmitting(true)
    setError(null)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const audioFilePath = await uploadAudioFile(file, user.id)

      const { data: generation, error: dbError } = await supabase
        .from('generations')
        .insert({
          user_id: user.id,
          audio_file_path: audioFilePath,
          audio_file_name: file.name,
          status: 'pending' as const,
        })
        .select()
        .single() as { data: Generation | null; error: Error | null }

      if (dbError || !generation) throw dbError ?? new Error('Failed to create generation')

      const triggerRes = await fetch('/api/n8n/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          generationId: generation.id,
          audioFilePath,
          userId: user.id,
        }),
      })

      if (!triggerRes.ok) {
        toast.warning('Upload succeeded but workflow trigger failed. Generation will retry.')
      } else {
        toast.success('Upload complete! Processing your audio...')
      }

      router.push(`/generation/${generation.id}`)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      setError(msg)
      toast.error(msg)
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">Audio file</label>
        <AudioUploader onFileSelect={setFile} disabled={submitting} />
      </div>

      {error && (
        <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <button
        type="submit"
        disabled={!file || submitting}
        className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
      >
        {submitting ? 'Uploading...' : 'Generate Content'}
      </button>
    </form>
  )
}
