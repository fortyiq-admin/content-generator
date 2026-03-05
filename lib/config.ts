function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

export const config = {
  supabase: {
    url: requireEnv('NEXT_PUBLIC_SUPABASE_URL'),
    anonKey: requireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
    serviceRoleKey: requireEnv('SUPABASE_SERVICE_ROLE_KEY'),
  },
  n8n: {
    webhookUrl: requireEnv('N8N_WEBHOOK_URL'),
    webhookSecret: process.env.N8N_WEBHOOK_SECRET ?? '',
  },
  assemblyai: {
    apiKey: requireEnv('ASSEMBLYAI_API_KEY'),
  },
  adminEmails: (process.env.ADMIN_EMAILS ?? '').split(',').map(e => e.trim()).filter(Boolean),
} as const
