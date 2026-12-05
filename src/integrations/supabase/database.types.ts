import type { HomeLayoutConfig } from '@/shared/validation/identity';

export type ProfileVisibility = 'public' | 'friends' | 'private';
export type ReducedMotionOverride = 'system' | 'reduce' | 'allow';

export type ProfileRow = {
  id: string;
  auri_id: string;
  username: string | null;
  display_name: string;
  avatar_id: string | null;
  avatar_url: string | null;
  visibility: ProfileVisibility;
  allow_auri_id_lookup: boolean;
  username_updated_at: string | null;
  created_at: string;
  updated_at: string;
};

export type UserSettingsRow = {
  user_id: string;
  timezone: string;
  week_start: number;
  sound_enabled: boolean;
  reduced_motion_override: ReducedMotionOverride;
  notifications_enabled: boolean;
  home_layout: HomeLayoutConfig;
  created_at: string;
  updated_at: string;
};

export type PublicProfileLookupResult = {
  auri_id: string;
  username: string | null;
  display_name: string;
  avatar_id: string | null;
  avatar_url: string | null;
  visibility: ProfileVisibility;
};

/** Typed schema mirroring supabase/migrations/0001_core_identity.sql. */
export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '12';
  };
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: {
          id: string;
          auri_id: string;
          username?: string | null;
          display_name?: string;
          avatar_id?: string | null;
          avatar_url?: string | null;
          visibility?: ProfileVisibility;
          allow_auri_id_lookup?: boolean;
          username_updated_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          username?: string | null;
          display_name?: string;
          avatar_id?: string | null;
          avatar_url?: string | null;
          visibility?: ProfileVisibility;
          allow_auri_id_lookup?: boolean;
          username_updated_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_settings: {
        Row: UserSettingsRow;
        Insert: {
          user_id: string;
          timezone?: string;
          week_start?: number;
          sound_enabled?: boolean;
          reduced_motion_override?: ReducedMotionOverride;
          notifications_enabled?: boolean;
          home_layout?: HomeLayoutConfig;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          timezone?: string;
          week_start?: number;
          sound_enabled?: boolean;
          reduced_motion_override?: ReducedMotionOverride;
          notifications_enabled?: boolean;
          home_layout?: HomeLayoutConfig;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      update_username: {
        Args: { p_username: string };
        Returns: string;
      };
      lookup_public_profile: {
        Args: { p_query: string };
        Returns: PublicProfileLookupResult[];
      };
      export_my_data: {
        Args: Record<string, never>;
        Returns: Record<string, unknown>;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
