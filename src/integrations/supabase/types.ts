export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      automation_settings: {
        Row: {
          enabled_stores: string[]
          mode: string
          notify_auth: boolean
          notify_claimed: boolean
          notify_expiring: boolean
          notify_failed: boolean
          notify_new: boolean
          scan_frequency: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          enabled_stores?: string[]
          mode?: string
          notify_auth?: boolean
          notify_claimed?: boolean
          notify_expiring?: boolean
          notify_failed?: boolean
          notify_new?: boolean
          scan_frequency?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          enabled_stores?: string[]
          mode?: string
          notify_auth?: boolean
          notify_claimed?: boolean
          notify_expiring?: boolean
          notify_failed?: boolean
          notify_new?: boolean
          scan_frequency?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      claim_history: {
        Row: {
          created_at: string
          game_title: string
          id: string
          message: string | null
          offer_id: string | null
          status: string
          store_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          game_title: string
          id?: string
          message?: string | null
          offer_id?: string | null
          status: string
          store_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          game_title?: string
          id?: string
          message?: string | null
          offer_id?: string | null
          status?: string
          store_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "claim_history_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "offers"
            referencedColumns: ["id"]
          },
        ]
      }
      claim_queue: {
        Row: {
          attempts: number
          created_at: string
          id: string
          last_error: string | null
          offer_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          id?: string
          last_error?: string | null
          offer_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attempts?: number
          created_at?: string
          id?: string
          last_error?: string | null
          offer_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "claim_queue_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "offers"
            referencedColumns: ["id"]
          },
        ]
      }
      connected_accounts: {
        Row: {
          connected_at: string | null
          created_at: string
          external_user_id: string | null
          external_username: string | null
          id: string
          status: string
          store_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          connected_at?: string | null
          created_at?: string
          external_user_id?: string | null
          external_username?: string | null
          id?: string
          status?: string
          store_id: string
          user_id: string
        }
        Update: {
          connected_at?: string | null
          created_at?: string
          external_user_id?: string | null
          external_username?: string | null
          id?: string
          status?: string
          store_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "connected_accounts_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      games: {
        Row: {
          cover_url: string | null
          created_at: string
          description: string | null
          external_id: string
          genre: string | null
          id: string
          release_date: string | null
          store_id: string
          store_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cover_url?: string | null
          created_at?: string
          description?: string | null
          external_id: string
          genre?: string | null
          id?: string
          release_date?: string | null
          store_id: string
          store_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          cover_url?: string | null
          created_at?: string
          description?: string | null
          external_id?: string
          genre?: string | null
          id?: string
          release_date?: string | null
          store_id?: string
          store_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "games_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_logs: {
        Row: {
          created_at: string
          id: string
          level: string
          message: string
          scan_job_id: string | null
          store_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          level?: string
          message: string
          scan_job_id?: string | null
          store_id: string
        }
        Update: {
          created_at?: string
          id?: string
          level?: string
          message?: string
          scan_job_id?: string | null
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "integration_logs_scan_job_id_fkey"
            columns: ["scan_job_id"]
            isOneToOne: false
            referencedRelation: "scan_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integration_logs_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          kind: string
          link: string | null
          read: boolean
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          kind: string
          link?: string | null
          read?: boolean
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          kind?: string
          link?: string | null
          read?: boolean
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      offers: {
        Row: {
          created_at: string
          currency: string | null
          current_price: number | null
          ends_at: string | null
          game_id: string
          id: string
          is_active: boolean
          last_checked_at: string
          offer_type: string
          original_price: number | null
          starts_at: string | null
          store_id: string
          verification_source: string | null
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string | null
          current_price?: number | null
          ends_at?: string | null
          game_id: string
          id?: string
          is_active?: boolean
          last_checked_at?: string
          offer_type?: string
          original_price?: number | null
          starts_at?: string | null
          store_id: string
          verification_source?: string | null
          verification_status?: string
        }
        Update: {
          created_at?: string
          currency?: string | null
          current_price?: number | null
          ends_at?: string | null
          game_id?: string
          id?: string
          is_active?: boolean
          last_checked_at?: string
          offer_type?: string
          original_price?: number | null
          starts_at?: string | null
          store_id?: string
          verification_source?: string | null
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "offers_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offers_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          language: string
          onboarded: boolean
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
          language?: string
          onboarded?: boolean
          timezone?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          language?: string
          onboarded?: boolean
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      scan_jobs: {
        Row: {
          error: string | null
          finished_at: string | null
          games_found: number
          id: string
          new_offers: number
          started_at: string
          status: string
          trigger: string
          triggered_by: string | null
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          finished_at?: string | null
          games_found?: number
          id?: string
          new_offers?: number
          started_at?: string
          status?: string
          trigger?: string
          triggered_by?: string | null
        }
        Update: {
          error?: string | null
          finished_at?: string | null
          games_found?: number
          id?: string
          new_offers?: number
          started_at?: string
          status?: string
          trigger?: string
          triggered_by?: string | null
        }
        Relationships: []
      }
      scan_results: {
        Row: {
          created_at: string
          error: string | null
          id: string
          items: number
          scan_job_id: string
          status: string
          store_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          items?: number
          scan_job_id: string
          status: string
          store_id: string
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          items?: number
          scan_job_id?: string
          status?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scan_results_scan_job_id_fkey"
            columns: ["scan_job_id"]
            isOneToOne: false
            referencedRelation: "scan_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scan_results_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      stores: {
        Row: {
          claim_supported: boolean
          data_source: string | null
          discovery_supported: boolean
          id: string
          last_error: string | null
          last_health_at: string | null
          name: string
          notes: string | null
          ownership_check_supported: boolean
          status: string
        }
        ComputedFields: never
        Insert: {
          claim_supported?: boolean
          data_source?: string | null
          discovery_supported?: boolean
          id: string
          last_error?: string | null
          last_health_at?: string | null
          name: string
          notes?: string | null
          ownership_check_supported?: boolean
          status?: string
        }
        Update: {
          claim_supported?: boolean
          data_source?: string | null
          discovery_supported?: boolean
          id?: string
          last_error?: string | null
          last_health_at?: string | null
          name?: string
          notes?: string | null
          ownership_check_supported?: boolean
          status?: string
        }
        Relationships: []
      }
      user_library: {
        Row: {
          created_at: string
          game_id: string
          id: string
          notes: string | null
          ownership_verified: boolean
          status: string
          updated_at: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          game_id: string
          id?: string
          notes?: string | null
          ownership_verified?: boolean
          status?: string
          updated_at?: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          game_id?: string
          id?: string
          notes?: string | null
          ownership_verified?: boolean
          status?: string
          updated_at?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_library_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
