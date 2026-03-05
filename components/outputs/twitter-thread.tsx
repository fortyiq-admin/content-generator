'use client'

import { toast } from 'sonner'
import type { TwitterThread as TwitterThreadType } from '@/types/database'

type Props = {
  thread: TwitterThreadType
}

export function TwitterThread({ thread }: Props) {
  async function copyText(text: string, label: string) {
    await navigator.clipboard.writeText(text)
    toast.success(`${label} copied!`)
  }

  const fullThread = thread.tweets.join('\n\n')

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">Twitter Thread ({thread.tweets.length} tweets)</h3>
        <button onClick={() => copyText(fullThread, 'Full thread')} className="copy-btn">
          Copy full thread
        </button>
      </div>

      <div className="space-y-3">
        {thread.tweets.map((tweet, i) => (
          <div key={i} className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-500">
                {i + 1}
              </span>
              <div className="flex-1 min-w-0 space-y-2">
                <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">{tweet}</p>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-medium ${
                    tweet.length > 280 ? 'text-red-500' :
                    tweet.length > 240 ? 'text-yellow-600' :
                                         'text-gray-400'
                  }`}>
                    {tweet.length}/280
                  </span>
                  <button onClick={() => copyText(tweet, `Tweet ${i + 1}`)} className="copy-btn">
                    Copy
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
