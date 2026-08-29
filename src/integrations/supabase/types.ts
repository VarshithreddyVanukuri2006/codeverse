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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      admin_allowlist: {
        Row: {
          created_at: string
          email: string
        }
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          active: boolean
          author_id: string
          body: string
          created_at: string
          id: string
          kind: string
          pinned: boolean
          title: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          author_id: string
          body?: string
          created_at?: string
          id?: string
          kind?: string
          pinned?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          kind?: string
          pinned?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      blog_comments: {
        Row: {
          blog_id: string
          content: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          blog_id: string
          content: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          blog_id?: string
          content?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_comments_blog_id_fkey"
            columns: ["blog_id"]
            isOneToOne: false
            referencedRelation: "interview_blogs"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_likes: {
        Row: {
          blog_id: string
          created_at: string
          user_id: string
        }
        Insert: {
          blog_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          blog_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_likes_blog_id_fkey"
            columns: ["blog_id"]
            isOneToOne: false
            referencedRelation: "interview_blogs"
            referencedColumns: ["id"]
          },
        ]
      }
      bounties: {
        Row: {
          accepted_answer_id: string | null
          author_id: string
          created_at: string
          details: string
          id: string
          points: number
          status: string
          title: string
          topic: string
          updated_at: string
        }
        Insert: {
          accepted_answer_id?: string | null
          author_id: string
          created_at?: string
          details?: string
          id?: string
          points?: number
          status?: string
          title: string
          topic?: string
          updated_at?: string
        }
        Update: {
          accepted_answer_id?: string | null
          author_id?: string
          created_at?: string
          details?: string
          id?: string
          points?: number
          status?: string
          title?: string
          topic?: string
          updated_at?: string
        }
        Relationships: []
      }
      bounty_answers: {
        Row: {
          accepted: boolean
          author_id: string
          body: string
          bounty_id: string
          created_at: string
          id: string
          updated_at: string
        }
        Insert: {
          accepted?: boolean
          author_id: string
          body: string
          bounty_id: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          accepted?: boolean
          author_id?: string
          body?: string
          bounty_id?: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bounty_answers_bounty_id_fkey"
            columns: ["bounty_id"]
            isOneToOne: false
            referencedRelation: "bounties"
            referencedColumns: ["id"]
          },
        ]
      }
      game_results: {
        Row: {
          best_streak: number
          correct: number
          created_at: string
          duration_ms: number
          game_id: string
          id: string
          rounds: number
          score: number
          user_id: string
          won: boolean
        }
        Insert: {
          best_streak?: number
          correct?: number
          created_at?: string
          duration_ms?: number
          game_id: string
          id?: string
          rounds?: number
          score?: number
          user_id: string
          won?: boolean
        }
        Update: {
          best_streak?: number
          correct?: number
          created_at?: string
          duration_ms?: number
          game_id?: string
          id?: string
          rounds?: number
          score?: number
          user_id?: string
          won?: boolean
        }
        Relationships: []
      }
      group_members: {
        Row: {
          created_at: string
          group_id: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_messages: {
        Row: {
          content: string
          created_at: string
          group_id: string
          id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          group_id: string
          id?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          group_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_messages_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          created_at: string
          created_by: string | null
          description: string
          id: string
          name: string
          slug: string
          topic: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          name: string
          slug: string
          topic?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          name?: string
          slug?: string
          topic?: string
        }
        Relationships: []
      }
      interview_blogs: {
        Row: {
          author_id: string
          company: string
          content: string
          created_at: string
          difficulty: string
          id: string
          outcome: string
          role: string
          rounds: number
          tags: string[]
          title: string
        }
        Insert: {
          author_id: string
          company?: string
          content?: string
          created_at?: string
          difficulty?: string
          id?: string
          outcome?: string
          role?: string
          rounds?: number
          tags?: string[]
          title: string
        }
        Update: {
          author_id?: string
          company?: string
          content?: string
          created_at?: string
          difficulty?: string
          id?: string
          outcome?: string
          role?: string
          rounds?: number
          tags?: string[]
          title?: string
        }
        Relationships: []
      }
      moderation_log: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          id: string
          reason: string
          target_id: string
          target_type: string
        }
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          id?: string
          reason?: string
          target_id?: string
          target_type: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          id?: string
          reason?: string
          target_id?: string
          target_type?: string
        }
        Relationships: []
      }
      notes: {
        Row: {
          created_at: string
          flashcards: Json
          id: string
          key_points: string[]
          pitfalls: string[]
          problem_slug: string
          problem_title: string
          starred: boolean
          summary: string
          template: string
          topic: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          flashcards?: Json
          id?: string
          key_points?: string[]
          pitfalls?: string[]
          problem_slug?: string
          problem_title?: string
          starred?: boolean
          summary?: string
          template?: string
          topic?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          flashcards?: Json
          id?: string
          key_points?: string[]
          pitfalls?: string[]
          problem_slug?: string
          problem_title?: string
          starred?: boolean
          summary?: string
          template?: string
          topic?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      platform_config: {
        Row: {
          created_at: string
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          created_at?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value: Json
        }
        Update: {
          created_at?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      profile_moderation: {
        Row: {
          created_at: string
          is_suspended: boolean
          suspended_reason: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          is_suspended?: boolean
          suspended_reason?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          is_suspended?: boolean
          suspended_reason?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_moderation_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "leaderboard_stats"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "profile_moderation_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_moderation_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string
          company: string
          created_at: string
          display_name: string
          experience_level: string
          headline: string
          id: string
          linkedin_url: string
          skills: string[]
          target_companies: string
          username: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string
          company?: string
          created_at?: string
          display_name?: string
          experience_level?: string
          headline?: string
          id: string
          linkedin_url?: string
          skills?: string[]
          target_companies?: string
          username: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string
          company?: string
          created_at?: string
          display_name?: string
          experience_level?: string
          headline?: string
          id?: string
          linkedin_url?: string
          skills?: string[]
          target_companies?: string
          username?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          apply_link: string
          author_id: string
          company: string
          created_at: string
          description: string
          expires_at: string | null
          id: string
          location: string
          open: boolean
          role_title: string
          seats: number
          updated_at: string
        }
        Insert: {
          apply_link?: string
          author_id: string
          company: string
          created_at?: string
          description?: string
          expires_at?: string | null
          id?: string
          location?: string
          open?: boolean
          role_title: string
          seats?: number
          updated_at?: string
        }
        Update: {
          apply_link?: string
          author_id?: string
          company?: string
          created_at?: string
          description?: string
          expires_at?: string | null
          id?: string
          location?: string
          open?: boolean
          role_title?: string
          seats?: number
          updated_at?: string
        }
        Relationships: []
      }
      submissions: {
        Row: {
          code: string
          created_at: string
          difficulty: string
          id: string
          language: string
          points: number
          problem_slug: string
          problem_title: string
          score: number
          user_id: string
          verdict: string
        }
        Insert: {
          code?: string
          created_at?: string
          difficulty?: string
          id?: string
          language?: string
          points?: number
          problem_slug: string
          problem_title?: string
          score?: number
          user_id: string
          verdict?: string
        }
        Update: {
          code?: string
          created_at?: string
          difficulty?: string
          id?: string
          language?: string
          points?: number
          problem_slug?: string
          problem_title?: string
          score?: number
          user_id?: string
          verdict?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      game_leaderboard_stats: {
        Row: {
          best_score: number | null
          best_streak: number | null
          display_name: string | null
          game_id: string | null
          losses: number | null
          plays: number | null
          total_score: number | null
          user_id: string | null
          username: string | null
          wins: number | null
        }
        Relationships: []
      }
      leaderboard_stats: {
        Row: {
          avatar_url: string | null
          company: string | null
          display_name: string | null
          easy_solved: number | null
          hard_solved: number | null
          medium_solved: number | null
          points: number | null
          solved: number | null
          user_id: string | null
          username: string | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          company: string | null
          created_at: string | null
          display_name: string | null
          experience_level: string | null
          headline: string | null
          id: string | null
          linkedin_url: string | null
          skills: string[] | null
          target_companies: string | null
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          company?: string | null
          created_at?: string | null
          display_name?: string | null
          experience_level?: string | null
          headline?: string | null
          id?: string | null
          linkedin_url?: string | null
          skills?: string[] | null
          target_companies?: string | null
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          company?: string | null
          created_at?: string | null
          display_name?: string | null
          experience_level?: string | null
          headline?: string | null
          id?: string | null
          linkedin_url?: string | null
          skills?: string[] | null
          target_companies?: string | null
          username?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_list_suspensions: {
        Args: never
        Returns: {
          id: string
          is_suspended: boolean
          suspended_reason: string
        }[]
      }
      admin_set_suspension: {
        Args: { _reason?: string; _suspended: boolean; _user_id: string }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_active_member: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
