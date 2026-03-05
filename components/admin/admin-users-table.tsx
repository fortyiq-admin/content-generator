'use client'

import { useState } from 'react'
import { toast } from 'sonner'

type UserRow = {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  voice_guide_notion_id: string | null
  created_at: string
}

export function AdminUsersTable({ users }: { users: UserRow[] }) {
  const [editing, setEditing] = useState<string | null>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState<string | null>(null)

  function startEdit(user: UserRow) {
    setEditing(user.id)
    setValues(v => ({ ...v, [user.id]: user.voice_guide_notion_id ?? '' }))
  }

  async function saveVoiceGuide(userId: string) {
    setSaving(userId)
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voice_guide_notion_id: values[userId] || null }),
      })
      if (!res.ok) {
        const { error } = await res.json()
        throw new Error(error ?? 'Failed to save')
      }
      toast.success('Voice guide updated')
      setEditing(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setSaving(null)
    }
  }

  if (users.length === 0) {
    return (
      <div className="px-6 py-8 text-center text-sm text-gray-500">
        No users yet. Invite a client above.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs font-medium text-gray-500">
            <th className="px-6 py-3">User</th>
            <th className="px-6 py-3">Voice Guide (Notion Page ID)</th>
            <th className="px-6 py-3">Joined</th>
            <th className="px-6 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {users.map(user => (
            <tr key={user.id} className="hover:bg-gray-50">
              <td className="px-6 py-4">
                <div className="font-medium text-gray-900">{user.full_name ?? '—'}</div>
                <div className="text-gray-500">{user.email}</div>
              </td>
              <td className="px-6 py-4">
                {editing === user.id ? (
                  <input
                    type="text"
                    value={values[user.id] ?? ''}
                    onChange={e => setValues(v => ({ ...v, [user.id]: e.target.value }))}
                    placeholder="Notion URL or page ID"
                    className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    autoFocus
                  />
                ) : (
                  <span className={user.voice_guide_notion_id ? 'text-gray-900 font-mono text-xs' : 'text-gray-400'}>
                    {user.voice_guide_notion_id ?? 'Not set'}
                  </span>
                )}
              </td>
              <td className="px-6 py-4 text-gray-500">
                {new Date(user.created_at).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 text-right">
                {editing === user.id ? (
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => saveVoiceGuide(user.id)}
                      disabled={saving === user.id}
                      className="rounded bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {saving === user.id ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      onClick={() => setEditing(null)}
                      className="rounded px-3 py-1 text-xs font-semibold text-gray-500 hover:text-gray-700"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => startEdit(user)}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700"
                  >
                    {user.voice_guide_notion_id ? 'Edit' : 'Set guide'}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
