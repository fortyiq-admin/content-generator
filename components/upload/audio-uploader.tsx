'use client'

import { useCallback, useState } from 'react'

const ACCEPTED_TYPES = ['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/wav', 'audio/webm']
const ACCEPTED_EXTENSIONS = '.mp3,.m4a,.wav,.webm'
const MAX_BYTES = 100 * 1024 * 1024 // 100MB

type Props = {
  onFileSelect: (file: File) => void
  disabled?: boolean
}

export function AudioUploader({ onFileSelect, disabled }: Props) {
  const [dragging, setDragging] = useState(false)
  const [selected, setSelected] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  function validate(file: File): string | null {
    if (!ACCEPTED_TYPES.includes(file.type) && !file.name.match(/\.(mp3|m4a|wav|webm)$/i)) {
      return 'Only mp3, m4a, wav, and webm files are supported.'
    }
    if (file.size > MAX_BYTES) {
      return `File is too large. Maximum size is 100MB (yours: ${(file.size / 1024 / 1024).toFixed(1)}MB).`
    }
    return null
  }

  function handleFile(file: File) {
    const err = validate(file)
    if (err) {
      setError(err)
      setSelected(null)
      return
    }
    setError(null)
    setSelected(file)
    onFileSelect(file)
  }

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [])

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  function clearFile() {
    setSelected(null)
    setError(null)
  }

  return (
    <div className="space-y-2">
      {selected ? (
        <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <AudioIcon />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-900">{selected.name}</p>
              <p className="text-xs text-gray-500">{(selected.size / 1024 / 1024).toFixed(1)} MB</p>
            </div>
          </div>
          {!disabled && (
            <button
              type="button"
              onClick={clearFile}
              className="ml-4 shrink-0 text-gray-400 hover:text-gray-600"
              aria-label="Remove file"
            >
              <XIcon />
            </button>
          )}
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors ${
            dragging ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-white hover:border-gray-400'
          } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
        >
          <input
            type="file"
            accept={ACCEPTED_EXTENSIONS}
            onChange={onInputChange}
            disabled={disabled}
            className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
          />
          <UploadIcon />
          <p className="mt-3 text-sm font-medium text-gray-700">
            Drag & drop your audio file, or <span className="text-blue-600">browse</span>
          </p>
          <p className="mt-1 text-xs text-gray-400">mp3, m4a, wav, webm — max 100MB</p>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}

function UploadIcon() {
  return (
    <svg className="h-10 w-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
    </svg>
  )
}

function AudioIcon() {
  return (
    <svg className="h-5 w-5 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m9 9 10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
  )
}
