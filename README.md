# VoiceClone — Content Generator

Upload a voice memo, get back a blog post, Twitter thread, and LinkedIn post — written in your voice.

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Backend / DB / Storage | Supabase |
| Auth | Google OAuth via Supabase |
| Transcription | AssemblyAI (via n8n) |
| AI Workflow | n8n |
| Hosting | Vercel + Supabase |

## Local Setup

```bash
npm install
cp .env.example .env.local
# Fill in .env.local with your credentials (see below)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → service_role key |
| `N8N_WEBHOOK_URL` | n8n instance → your webhook trigger URL |
| `N8N_WEBHOOK_SECRET` | n8n → webhook node → header auth token |
| `ASSEMBLYAI_API_KEY` | assemblyai.com → dashboard |

## Database Setup

1. Create a Supabase project
2. Go to **SQL Editor** and run the full contents of `supabase/migrations/001_initial_schema.sql`
3. Enable **Realtime** on the `generations` table: Supabase → Database → Replication → enable `generations`

## Google OAuth Setup

1. Google Cloud Console → APIs & Services → Credentials → Create OAuth Client ID (Web)
2. Add authorized redirect URI: `https://<your-project>.supabase.co/auth/v1/callback`
3. Copy Client ID + Secret → Supabase → Authentication → Providers → Google

## n8n Webhook Integration

The app sends a POST to `N8N_WEBHOOK_URL` when a generation is created:

```json
{
  "generationId": "uuid",
  "audioFilePath": "user-id/timestamp.mp3",
  "userId": "uuid"
}
```

n8n posts back to `POST /api/n8n/callback` as processing progresses:

```json
{
  "generationId": "uuid",
  "status": "transcribing | generating | completed | failed",
  "transcript": "...",
  "blog_output": "...",
  "twitter_output": { "tweets": ["...", "..."] },
  "linkedin_output": "...",
  "score": 95,
  "error_message": "..."
}
```

Include `Authorization: Bearer <N8N_WEBHOOK_SECRET>` on the callback request.

## Deployment (Vercel)

1. Push repo to GitHub
2. Import in Vercel → it auto-detects Next.js
3. Add all environment variables from `.env.example`
4. Deploy

## Development Commands

```bash
npm run dev      # Dev server at localhost:3000
npm run build    # Production build
npm run lint     # ESLint
```

## Accepted Audio Formats

`mp3`, `m4a`, `wav`, `webm` — max 100MB per file
