'use client'

import { toast } from 'sonner'

const LINKEDIN_MAX = 3000

type Props = {
  content: string
}

export function LinkedInOutput({ content }: Props) {
  async function handleCopy() {
    await navigator.clipboard.writeText(content)
    toast.success('LinkedIn post copied!')
  }

  const isOverLimit = content.length > LINKEDIN_MAX

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">LinkedIn Post</h3>
        <div className="flex items-center gap-3">
          <span className={`text-xs font-medium ${isOverLimit ? 'text-red-500' : 'text-gray-400'}`}>
            {content.length.toLocaleString()}/{LINKEDIN_MAX.toLocaleString()}
          </span>
          <button onClick={handleCopy} className="copy-btn">Copy</button>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        {isOverLimit && (
          <div className="mb-4 rounded-md bg-yellow-50 px-3 py-2 text-xs text-yellow-700">
            Post exceeds LinkedIn&apos;s 3,000 character limit by {(content.length - LINKEDIN_MAX).toLocaleString()} characters.
          </div>
        )}
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-800">{content}</p>
      </div>
    </div>
  )
}
