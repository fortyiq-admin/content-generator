import { createClient } from '@/lib/supabase/server'
import { GenerateForm } from '@/components/generate/generate-form'

export default async function GeneratePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: userRow } = user
    ? await supabase.from('users').select('voice_guide_notion_id').eq('id', user.id).single()
    : { data: null }

  const hasVoiceGuide = !!userRow?.voice_guide_notion_id

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">New Generation</h1>
        <p className="mt-1 text-sm text-gray-500">
          Upload a voice memo and we&apos;ll generate a blog post, Twitter thread, and LinkedIn post.
        </p>
      </div>

      {!hasVoiceGuide && (
        <div className="rounded-md border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
          Your voice guide hasn&apos;t been set up yet. Contact fortyIQ to get started.
        </div>
      )}

      <GenerateForm />
    </div>
  )
}
