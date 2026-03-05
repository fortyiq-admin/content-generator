'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Generation, GenerationStatus } from '@/types/database'

const STEPS: { status: GenerationStatus; label: string }[] = [
  { status: 'pending',      label: 'Queued' },
  { status: 'transcribing', label: 'Transcribing audio' },
  { status: 'generating',   label: 'Generating content' },
  { status: 'completed',    label: 'Done' },
]

const STATUS_ORDER: Record<GenerationStatus, number> = {
  pending:      0,
  transcribing: 1,
  generating:   2,
  completed:    3,
  failed:       4,
}

type Props = {
  generation: Generation
  onComplete?: (updated: Generation) => void
}

export function GenerationStatus({ generation: initial, onComplete }: Props) {
  const [generation, setGeneration] = useState<Generation>(initial)
  const supabase = createClient()

  useEffect(() => {
    if (initial.status === 'completed' || initial.status === 'failed') return

    const channel = supabase
      .channel(`generation:${initial.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'generations',
          filter: `id=eq.${initial.id}`,
        },
        (payload) => {
          const updated = payload.new as Generation
          setGeneration(updated)
          if (updated.status === 'completed' || updated.status === 'failed') {
            onComplete?.(updated)
            supabase.removeChannel(channel)
          }
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [initial.id, initial.status])

  if (generation.status === 'failed') {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-5">
        <p className="font-medium text-red-700">Generation failed</p>
        {generation.error_message && (
          <p className="mt-1 text-sm text-red-600">{generation.error_message}</p>
        )}
      </div>
    )
  }

  const currentStep = STATUS_ORDER[generation.status]

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <p className="mb-6 text-sm font-medium text-gray-500">Processing your audio...</p>
      <ol className="space-y-4">
        {STEPS.map((step, i) => {
          const stepOrder = STATUS_ORDER[step.status]
          const isDone = currentStep > stepOrder
          const isActive = currentStep === stepOrder

          return (
            <li key={step.status} className="flex items-center gap-3">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                isDone    ? 'bg-green-500 text-white' :
                isActive  ? 'bg-blue-600 text-white' :
                            'bg-gray-100 text-gray-400'
              }`}>
                {isDone ? <CheckIcon /> : i + 1}
              </span>
              <span className={`text-sm ${
                isDone   ? 'text-gray-500 line-through' :
                isActive ? 'font-semibold text-gray-900' :
                           'text-gray-400'
              }`}>
                {step.label}
              </span>
              {isActive && (
                <span className="ml-auto flex h-4 w-4 shrink-0">
                  <span className="animate-ping absolute inline-flex h-4 w-4 rounded-full bg-blue-400 opacity-75" />
                  <span className="relative inline-flex h-4 w-4 rounded-full bg-blue-500" />
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function CheckIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
  )
}
