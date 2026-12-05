import type { HomeLayoutConfig } from '@/shared/validation/identity';

export type ProfileVisibility = 'public' | 'friends' | 'private';
export type ReducedMotionOverride = 'system' | 'reduce' | 'allow';

export type RitualCadence = 'daily' | 'weekdays' | 'weekends' | 'custom';
export type RitualTimeOfDay = 'morning' | 'afternoon' | 'evening' | 'anytime';
export type FocusMode = 'focus' | 'short_break' | 'long_break' | 'custom';
export type SoundscapeId = 'none' | 'rain' | 'forest' | 'hearth' | 'river';
export type JournalMood = 'calm' | 'grateful' | 'reflective' | 'heavy' | 'energized' | 'quiet';
export type SleepRestedFeeling = 'rested' | 'steady' | 'groggy' | 'restless';
export type TaskRecurrence = 'none' | 'daily' | 'weekdays' | 'weekly';
export type TaskPriority = 'low' | 'normal' | 'high';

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

export type RitualRow = {
  id: string;
  user_id: string;
  title: string;
  notes: string;
  cadence: RitualCadence;
  days_of_week: number[];
  time_of_day: RitualTimeOfDay;
  archived: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type RitualCompletionRow = {
  id: string;
  user_id: string;
  ritual_id: string;
  completed_on: string;
  note: string;
  created_at: string;
};

export type FocusSessionRow = {
  id: string;
  user_id: string;
  mode: FocusMode;
  label: string;
  planned_seconds: number;
  actual_seconds: number;
  soundscape: SoundscapeId;
  completed_on: string;
  started_at: string;
  ended_at: string;
  completed: boolean;
  created_at: string;
};

export type JournalEntryRow = {
  id: string;
  user_id: string;
  entry_date: string;
  title: string;
  content: string;
  mood: JournalMood | null;
  tags: string[];
  created_at: string;
  updated_at: string;
};

export type SleepLogRow = {
  id: string;
  user_id: string;
  night_of: string;
  bedtime_at: string;
  wake_at: string;
  duration_minutes: number;
  quality: number;
  rested_feeling: SleepRestedFeeling;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type TaskRow = {
  id: string;
  user_id: string;
  title: string;
  notes: string;
  due_on: string | null;
  recurrence: TaskRecurrence;
  priority: TaskPriority;
  completed: boolean;
  completed_on: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

/** Typed schema mirroring supabase/migrations/0001_core_identity.sql and 0002_everyday.sql. */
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
      rituals: {
        Row: RitualRow;
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          notes?: string;
          cadence?: RitualCadence;
          days_of_week?: number[];
          time_of_day?: RitualTimeOfDay;
          archived?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          notes?: string;
          cadence?: RitualCadence;
          days_of_week?: number[];
          time_of_day?: RitualTimeOfDay;
          archived?: boolean;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      ritual_completions: {
        Row: RitualCompletionRow;
        Insert: {
          id?: string;
          user_id: string;
          ritual_id: string;
          completed_on: string;
          note?: string;
          created_at?: string;
        };
        Update: {
          note?: string;
        };
        Relationships: [];
      };
      focus_sessions: {
        Row: FocusSessionRow;
        Insert: {
          id?: string;
          user_id: string;
          mode?: FocusMode;
          label?: string;
          planned_seconds: number;
          actual_seconds: number;
          soundscape?: SoundscapeId;
          completed_on: string;
          started_at: string;
          ended_at: string;
          completed?: boolean;
          created_at?: string;
        };
        Update: {
          label?: string;
          completed?: boolean;
        };
        Relationships: [];
      };
      journal_entries: {
        Row: JournalEntryRow;
        Insert: {
          id?: string;
          user_id: string;
          entry_date: string;
          title?: string;
          content: string;
          mood?: JournalMood | null;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          entry_date?: string;
          title?: string;
          content?: string;
          mood?: JournalMood | null;
          tags?: string[];
          updated_at?: string;
        };
        Relationships: [];
      };
      sleep_logs: {
        Row: SleepLogRow;
        Insert: {
          id?: string;
          user_id: string;
          night_of: string;
          bedtime_at: string;
          wake_at: string;
          duration_minutes: number;
          quality: number;
          rested_feeling?: SleepRestedFeeling;
          notes?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          night_of?: string;
          bedtime_at?: string;
          wake_at?: string;
          duration_minutes?: number;
          quality?: number;
          rested_feeling?: SleepRestedFeeling;
          notes?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      tasks: {
        Row: TaskRow;
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          notes?: string;
          due_on?: string | null;
          recurrence?: TaskRecurrence;
          priority?: TaskPriority;
          completed?: boolean;
          completed_on?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          notes?: string;
          due_on?: string | null;
          recurrence?: TaskRecurrence;
          priority?: TaskPriority;
          completed?: boolean;
          completed_on?: string | null;
          completed_at?: string | null;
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
