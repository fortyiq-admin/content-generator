'use client'

import ReactMarkdown from 'react-markdown'
import { toast } from 'sonner'

type Props = {
  content: string
  score?: number | null
}

export function BlogOutput({ content, score }: Props) {
  async function copyMarkdown() {
    await navigator.clipboard.writeText(content)
    toast.success('Markdown copied!')
  }

  async function copyPlain() {
    const plain = content
      .replace(/#{1,6}\s/g, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/`(.*?)`/g, '$1')
      .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    await navigator.clipboard.writeText(plain)
    toast.success('Plain text copied!')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-gray-700">Blog Post</h3>
          {score !== null && score !== undefined && (
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
              score >= 90 ? 'bg-green-100 text-green-700' :
              score >= 70 ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
            }`}>
              {score}/100
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={copyPlain} className="copy-btn">Copy plain text</button>
          <button onClick={copyMarkdown} className="copy-btn">Copy markdown</button>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="prose prose-sm max-w-none text-gray-800
          prose-headings:font-bold prose-headings:text-gray-900
          prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg
          prose-p:leading-relaxed prose-p:text-gray-700
          prose-strong:text-gray-900
          prose-ul:list-disc prose-ol:list-decimal
          prose-li:text-gray-700
          prose-blockquote:border-l-4 prose-blockquote:border-blue-300 prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-gray-600
        ">
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
      </div>
    </div>
  )
}
