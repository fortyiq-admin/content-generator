type TriggerPayload = {
  generationId: string
  audioFilePath: string
  userId: string
  voiceGuideNotionId: string | null
}

export async function triggerGeneration(payload: TriggerPayload) {
  const webhookUrl = process.env.N8N_WEBHOOK_URL
  const secret = process.env.N8N_WEBHOOK_SECRET

  if (!webhookUrl) throw new Error('N8N_WEBHOOK_URL is not set')

  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(secret ? { Authorization: `Bearer ${secret}` } : {}),
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    throw new Error(`n8n webhook failed: ${res.status} ${res.statusText}`)
  }

  return res.json().catch(() => null)
}
