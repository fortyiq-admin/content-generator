export type GenerationStatus = 'pending' | 'transcribing' | 'generating' | 'completed' | 'failed'

export type TwitterThread = {
  tweets: string[]
}

export type Database = {
  __InternalSupabase: { PostgrestVersion: '12' }
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          voice_guide_notion_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          voice_guide_notion_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          voice_guide_notion_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          id: string
          user_id: string
          name: string
          voice_guide_url: string | null
          voice_guide_content: string | null
          tone_keywords: string[]
          example_content: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          voice_guide_url?: string | null
          voice_guide_content?: string | null
          tone_keywords?: string[]
          example_content?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          voice_guide_url?: string | null
          voice_guide_content?: string | null
          tone_keywords?: string[]
          example_content?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'clients_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'users'
            referencedColumns: ['id']
          }
        ]
      }
      generations: {
        Row: {
          id: string
          user_id: string
          client_id: string | null
          audio_file_path: string
          audio_file_name: string
          status: GenerationStatus
          transcript: string | null
          blog_output: string | null
          twitter_output: TwitterThread | null
          linkedin_output: string | null
          score: number | null
          error_message: string | null
          transcription_started_at: string | null
          transcription_completed_at: string | null
          generation_started_at: string | null
          generation_completed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          client_id?: string | null
          audio_file_path: string
          audio_file_name: string
          status?: GenerationStatus
          transcript?: string | null
          blog_output?: string | null
          twitter_output?: TwitterThread | null
          linkedin_output?: string | null
          score?: number | null
          error_message?: string | null
          transcription_started_at?: string | null
          transcription_completed_at?: string | null
          generation_started_at?: string | null
          generation_completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          client_id?: string | null
          audio_file_path?: string
          audio_file_name?: string
          status?: GenerationStatus
          transcript?: string | null
          blog_output?: string | null
          twitter_output?: TwitterThread | null
          linkedin_output?: string | null
          score?: number | null
          error_message?: string | null
          transcription_started_at?: string | null
          transcription_completed_at?: string | null
          generation_started_at?: string | null
          generation_completed_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'generations_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'users'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'generations_client_id_fkey'
            columns: ['client_id']
            isOneToOne: false
            referencedRelation: 'clients'
            referencedColumns: ['id']
          }
        ]
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      generation_status: GenerationStatus
    }
  }
}

// Convenience row types
export type User = Database['public']['Tables']['users']['Row']
export type Client = Database['public']['Tables']['clients']['Row']
export type Generation = Database['public']['Tables']['generations']['Row']
