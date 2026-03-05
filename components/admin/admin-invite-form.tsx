'use client'

import { useState } from 'react'
import { toast } from 'sonner'

function extractNotionId(input: string): string {
  // Accept full Notion URLs or raw IDs
  // e.g. https://www.notion.so/workspace/Title-abc123def456 → abc123def456
  const match = input.match(/([a-f0-9]{32})/i) ?? input.match(/([a-f0-9-]{36})/i)
  return match ? match[1].replace(/-/g, '') : input.trim()
}

export function AdminInviteForm() {
  const [email, setEmail] = useState('')
  const [notionInput, setNotionInput] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    const notionId = notionInput ? extractNotionId(notionInput) : null
    try {
      const res = await fetch('/api/admin/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, voice_guide_notion_id: notionId || null }),
      })
      if (!res.ok) {
        const { error } = await res.json()
        throw new Error(error ?? 'Failed to send invite')
      }
      toast.success(`Invite sent to ${email}`)
      setEmail('')
      setNotionInput('')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to send invite')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex gap-3">
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="client@example.com"
          required
          className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={loading || !email}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
        >
          {loading ? 'Sending...' : 'Add & Invite'}
        </button>
      </div>
      <input
        type="text"
        value={notionInput}
        onChange={e => setNotionInput(e.target.value)}
        placeholder="Notion voice guide URL or page ID (optional — can set later)"
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
    </form>
  )
}
