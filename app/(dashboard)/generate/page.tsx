'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { AudioUploader } from '@/components/upload/audio-uploader'
import { uploadAudioFile } from '@/lib/supabase/storage'
import { createClient } from '@/lib/supabase/client'
import type { Generation } from '@/types/database'

export default function GeneratePage() {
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

      // 1. Upload file to Supabase Storage
      const audioFilePath = await uploadAudioFile(file, user.id)

      // 2. Create generation record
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

      // 3. Trigger n8n webhook via API route (keeps secret server-side)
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

      // 4. Redirect to detail page
      router.push(`/generation/${generation.id}`)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      setError(msg)
      toast.error(msg)
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">New Generation</h1>
        <p className="mt-1 text-sm text-gray-500">
          Upload a voice memo and we&apos;ll generate a blog post, Twitter thread, and LinkedIn post.
        </p>
      </div>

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
    </div>
  )
}
