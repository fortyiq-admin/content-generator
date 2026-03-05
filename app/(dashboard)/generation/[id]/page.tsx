'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { GenerationStatus } from '@/components/generation/generation-status'
import { BlogOutput } from '@/components/outputs/blog-output'
import { TwitterThread } from '@/components/outputs/twitter-thread'
import { LinkedInOutput } from '@/components/outputs/linkedin-output'
import type { Generation } from '@/types/database'

type Tab = 'blog' | 'twitter' | 'linkedin'

export default function GenerationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [generation, setGeneration] = useState<Generation | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>('blog')
  const supabase = createClient()

  useEffect(() => {
    supabase
      .from('generations')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        setGeneration(data as Generation | null)
        setLoading(false)
      })
  }, [id])

  async function handleDelete() {
    if (!generation) return
    if (!confirm('Delete this generation? This cannot be undone.')) return

    await fetch(`/api/generations/${generation.id}`, { method: 'DELETE' })
    router.push('/history')
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
        <div className="h-48 animate-pulse rounded-lg bg-gray-200" />
      </div>
    )
  }

  if (!generation) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">Generation not found.</p>
        <Link href="/dashboard" className="mt-4 inline-block text-sm text-blue-600 hover:underline">Back to dashboard</Link>
      </div>
    )
  }

  const isProcessing = generation.status === 'pending' || generation.status === 'transcribing' || generation.status === 'generating'

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold text-gray-900">{generation.audio_file_name}</h1>
          <p className="mt-1 text-sm text-gray-500">{new Date(generation.created_at).toLocaleString()}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link href="/generate" className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Generate Again
          </Link>
          <button
            onClick={handleDelete}
            className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Status / outputs */}
      {isProcessing ? (
        <GenerationStatus
          generation={generation}
          onComplete={(updated) => setGeneration(updated)}
        />
      ) : generation.status === 'failed' ? (
        <GenerationStatus generation={generation} />
      ) : (
        <div className="space-y-4">
          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex gap-6">
              {(['blog', 'twitter', 'linkedin'] as Tab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 text-sm font-medium transition-colors ${
                    activeTab === tab
                      ? 'border-b-2 border-blue-600 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab === 'twitter' ? 'Twitter Thread' : tab === 'linkedin' ? 'LinkedIn' : 'Blog Post'}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab content */}
          {activeTab === 'blog' && generation.blog_output && (
            <BlogOutput content={generation.blog_output} score={generation.score} />
          )}
          {activeTab === 'twitter' && generation.twitter_output && (
            <TwitterThread thread={generation.twitter_output} />
          )}
          {activeTab === 'linkedin' && generation.linkedin_output && (
            <LinkedInOutput content={generation.linkedin_output} />
          )}
        </div>
      )}
    </div>
  )
}
