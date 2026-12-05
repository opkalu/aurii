import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth';
import { useUserSettingsQuery } from '@/features/profile';
import { getSupabaseClient } from '@/integrations/supabase/client';
import type {
  FocusMode,
  JournalEntryRow,
  JournalMood,
  RitualCadence,
  RitualCompletionRow,
  RitualRow,
  RitualTimeOfDay,
  SleepLogRow,
  SleepRestedFeeling,
  SoundscapeId,
  TaskPriority,
  TaskRecurrence,
  TaskRow,
  FocusSessionRow,
} from '@/integrations/supabase/database.types';
import {
  getDayOfWeekFromYmd,
  getLocalDateString,
  getNextRecurringDate,
  shiftLocalDate,
} from '@/shared/dates/localDate';

export const everydayKeys = {
  all: (userId: string) => ['everyday', userId] as const,
  rituals: (userId: string) => ['everyday', userId, 'rituals'] as const,
  ritualCompletions: (userId: string, startYmd: string, endYmd: string) =>
    ['everyday', userId, 'ritual_completions', startYmd, endYmd] as const,
  focusSessions: (userId: string) => ['everyday', userId, 'focus_sessions'] as const,
  journalEntries: (userId: string) => ['everyday', userId, 'journal_entries'] as const,
  sleepLogs: (userId: string) => ['everyday', userId, 'sleep_logs'] as const,
  tasks: (userId: string) => ['everyday', userId, 'tasks'] as const,
};

export function useEverydayContext() {
  const { user } = useAuth();
  const settingsQuery = useUserSettingsQuery();
  const timezone =
    settingsQuery.data?.timezone ?? (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
  const weekStart = settingsQuery.data?.week_start ?? 1;
  const soundEnabled = settingsQuery.data?.sound_enabled ?? true;
  const todayYmd = getLocalDateString(timezone);

  return {
    userId: user?.id ?? null,
    timezone,
    weekStart,
    soundEnabled,
    todayYmd,
  };
}

// ---------------------------------------------------------------------------
// 1. Rituals & Completions
// ---------------------------------------------------------------------------

export function useRitualsQuery() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: everydayKeys.rituals(userId ?? 'anon'),
    enabled: Boolean(userId && supabase),
    queryFn: async (): Promise<RitualRow[]> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { data, error } = await supabase
        .from('rituals')
        .select('id, user_id, title, notes, cadence, days_of_week, time_of_day, archived, sort_order, created_at, updated_at')
        .eq('user_id', userId)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });

      if (error) throw new Error(error.message);
      return data;
    },
  });
}

export function useRitualCompletionsQuery(startYmd: string, endYmd: string) {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: everydayKeys.ritualCompletions(userId ?? 'anon', startYmd, endYmd),
    enabled: Boolean(userId && supabase),
    queryFn: async (): Promise<RitualCompletionRow[]> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { data, error } = await supabase
        .from('ritual_completions')
        .select('id, user_id, ritual_id, completed_on, note, created_at')
        .eq('user_id', userId)
        .gte('completed_on', startYmd)
        .lte('completed_on', endYmd)
        .order('completed_on', { ascending: false });

      if (error) throw new Error(error.message);
      return data;
    },
  });
}

export function useCreateRitualMutation() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      title: string;
      notes: string;
      cadence: RitualCadence;
      days_of_week: number[];
      time_of_day: RitualTimeOfDay;
    }): Promise<RitualRow> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { data, error } = await supabase
        .from('rituals')
        .insert({
          user_id: userId,
          title: input.title,
          notes: input.notes,
          cadence: input.cadence,
          days_of_week: input.days_of_week,
          time_of_day: input.time_of_day,
        })
        .select('id, user_id, title, notes, cadence, days_of_week, time_of_day, archived, sort_order, created_at, updated_at')
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      if (userId) void queryClient.invalidateQueries({ queryKey: everydayKeys.rituals(userId) });
    },
  });
}

export function useUpdateRitualMutation() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      id: string;
      patch: {
        title?: string;
        notes?: string;
        cadence?: RitualCadence;
        days_of_week?: number[];
        time_of_day?: RitualTimeOfDay;
        archived?: boolean;
      };
    }): Promise<RitualRow> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { data, error } = await supabase
        .from('rituals')
        .update(input.patch)
        .eq('id', input.id)
        .eq('user_id', userId)
        .select('id, user_id, title, notes, cadence, days_of_week, time_of_day, archived, sort_order, created_at, updated_at')
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      if (userId) void queryClient.invalidateQueries({ queryKey: everydayKeys.rituals(userId) });
    },
  });
}

export function useDeleteRitualMutation() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ritualId: string): Promise<void> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { error } = await supabase
        .from('rituals')
        .delete()
        .eq('id', ritualId)
        .eq('user_id', userId);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      if (userId) {
        void queryClient.invalidateQueries({ queryKey: everydayKeys.all(userId) });
      }
    },
  });
}

export function useToggleRitualCompletionMutation() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      ritualId: string;
      completedOn: string;
      currentlyCompleted: boolean;
    }): Promise<void> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      if (input.currentlyCompleted) {
        const { error } = await supabase
          .from('ritual_completions')
          .delete()
          .eq('user_id', userId)
          .eq('ritual_id', input.ritualId)
          .eq('completed_on', input.completedOn);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await supabase.from('ritual_completions').insert({
          user_id: userId,
          ritual_id: input.ritualId,
          completed_on: input.completedOn,
        });
        if (error) throw new Error(error.message);
      }
    },
    onSuccess: () => {
      if (userId) {
        void queryClient.invalidateQueries({ queryKey: everydayKeys.all(userId) });
      }
    },
  });
}

// ---------------------------------------------------------------------------
// 2. Focus Sessions
// ---------------------------------------------------------------------------

export function useFocusSessionsQuery() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: everydayKeys.focusSessions(userId ?? 'anon'),
    enabled: Boolean(userId && supabase),
    queryFn: async (): Promise<FocusSessionRow[]> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { data, error } = await supabase
        .from('focus_sessions')
        .select('id, user_id, mode, label, planned_seconds, actual_seconds, soundscape, completed_on, started_at, ended_at, completed, created_at')
        .eq('user_id', userId)
        .order('started_at', { ascending: false })
        .limit(120);

      if (error) throw new Error(error.message);
      return data;
    },
  });
}

export function useCreateFocusSessionMutation() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      mode: FocusMode;
      label: string;
      planned_seconds: number;
      actual_seconds: number;
      soundscape: SoundscapeId;
      completed_on: string;
      started_at: string;
      ended_at: string;
      completed: boolean;
    }): Promise<FocusSessionRow> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { data, error } = await supabase
        .from('focus_sessions')
        .insert({
          user_id: userId,
          ...input,
        })
        .select('id, user_id, mode, label, planned_seconds, actual_seconds, soundscape, completed_on, started_at, ended_at, completed, created_at')
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      if (userId) void queryClient.invalidateQueries({ queryKey: everydayKeys.focusSessions(userId) });
    },
  });
}

export function useDeleteFocusSessionMutation() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessionId: string): Promise<void> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { error } = await supabase
        .from('focus_sessions')
        .delete()
        .eq('id', sessionId)
        .eq('user_id', userId);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      if (userId) void queryClient.invalidateQueries({ queryKey: everydayKeys.focusSessions(userId) });
    },
  });
}

// ---------------------------------------------------------------------------
// 3. Journal Entries
// ---------------------------------------------------------------------------

export function useJournalEntriesQuery() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: everydayKeys.journalEntries(userId ?? 'anon'),
    enabled: Boolean(userId && supabase),
    queryFn: async (): Promise<JournalEntryRow[]> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { data, error } = await supabase
        .from('journal_entries')
        .select('id, user_id, entry_date, title, content, mood, tags, created_at, updated_at')
        .eq('user_id', userId)
        .order('entry_date', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(200);

      if (error) throw new Error(error.message);
      return data;
    },
  });
}

export function useSaveJournalEntryMutation() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      id?: string | undefined;
      entry_date: string;
      title: string;
      content: string;
      mood: JournalMood | null;
      tags: string[];
    }): Promise<JournalEntryRow> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      if (input.id) {
        const { data, error } = await supabase
          .from('journal_entries')
          .update({
            entry_date: input.entry_date,
            title: input.title,
            content: input.content,
            mood: input.mood,
            tags: input.tags,
          })
          .eq('id', input.id)
          .eq('user_id', userId)
          .select('id, user_id, entry_date, title, content, mood, tags, created_at, updated_at')
          .single();
        if (error) throw new Error(error.message);
        return data;
      }

      const { data, error } = await supabase
        .from('journal_entries')
        .insert({
          user_id: userId,
          entry_date: input.entry_date,
          title: input.title,
          content: input.content,
          mood: input.mood,
          tags: input.tags,
        })
        .select('id, user_id, entry_date, title, content, mood, tags, created_at, updated_at')
        .single();
      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      if (userId) void queryClient.invalidateQueries({ queryKey: everydayKeys.journalEntries(userId) });
    },
  });
}

export function useDeleteJournalEntryMutation() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (entryId: string): Promise<void> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { error } = await supabase
        .from('journal_entries')
        .delete()
        .eq('id', entryId)
        .eq('user_id', userId);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      if (userId) void queryClient.invalidateQueries({ queryKey: everydayKeys.journalEntries(userId) });
    },
  });
}

// ---------------------------------------------------------------------------
// 4. Sleep Logs
// ---------------------------------------------------------------------------

export function useSleepLogsQuery() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: everydayKeys.sleepLogs(userId ?? 'anon'),
    enabled: Boolean(userId && supabase),
    queryFn: async (): Promise<SleepLogRow[]> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { data, error } = await supabase
        .from('sleep_logs')
        .select('id, user_id, night_of, bedtime_at, wake_at, duration_minutes, quality, rested_feeling, notes, created_at, updated_at')
        .eq('user_id', userId)
        .order('night_of', { ascending: false })
        .limit(90);

      if (error) throw new Error(error.message);
      return data;
    },
  });
}

export function useUpsertSleepLogMutation() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      night_of: string;
      bedtime_at: string;
      wake_at: string;
      duration_minutes: number;
      quality: number;
      rested_feeling: SleepRestedFeeling;
      notes: string;
    }): Promise<SleepLogRow> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { data, error } = await supabase
        .from('sleep_logs')
        .upsert(
          {
            user_id: userId,
            ...input,
          },
          { onConflict: 'user_id,night_of' },
        )
        .select('id, user_id, night_of, bedtime_at, wake_at, duration_minutes, quality, rested_feeling, notes, created_at, updated_at')
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      if (userId) void queryClient.invalidateQueries({ queryKey: everydayKeys.sleepLogs(userId) });
    },
  });
}

export function useDeleteSleepLogMutation() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (logId: string): Promise<void> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { error } = await supabase
        .from('sleep_logs')
        .delete()
        .eq('id', logId)
        .eq('user_id', userId);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      if (userId) void queryClient.invalidateQueries({ queryKey: everydayKeys.sleepLogs(userId) });
    },
  });
}

// ---------------------------------------------------------------------------
// 5. Planner Tasks
// ---------------------------------------------------------------------------

export function useTasksQuery() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: everydayKeys.tasks(userId ?? 'anon'),
    enabled: Boolean(userId && supabase),
    queryFn: async (): Promise<TaskRow[]> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { data, error } = await supabase
        .from('tasks')
        .select('id, user_id, title, notes, due_on, recurrence, priority, completed, completed_on, completed_at, created_at, updated_at')
        .eq('user_id', userId)
        .order('completed', { ascending: true })
        .order('due_on', { ascending: true, nullsFirst: false })
        .order('created_at', { ascending: false })
        .limit(250);

      if (error) throw new Error(error.message);
      return data;
    },
  });
}

export function useCreateTaskMutation() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      title: string;
      notes: string;
      due_on: string | null;
      priority: TaskPriority;
      recurrence: TaskRecurrence;
    }): Promise<TaskRow> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          user_id: userId,
          ...input,
        })
        .select('id, user_id, title, notes, due_on, recurrence, priority, completed, completed_on, completed_at, created_at, updated_at')
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      if (userId) void queryClient.invalidateQueries({ queryKey: everydayKeys.tasks(userId) });
    },
  });
}

export function useUpdateTaskMutation() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      id: string;
      patch: {
        title?: string;
        notes?: string;
        due_on?: string | null;
        priority?: TaskPriority;
        recurrence?: TaskRecurrence;
      };
    }): Promise<TaskRow> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { data, error } = await supabase
        .from('tasks')
        .update(input.patch)
        .eq('id', input.id)
        .eq('user_id', userId)
        .select('id, user_id, title, notes, due_on, recurrence, priority, completed, completed_on, completed_at, created_at, updated_at')
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      if (userId) void queryClient.invalidateQueries({ queryKey: everydayKeys.tasks(userId) });
    },
  });
}

export function useToggleTaskCompletionMutation() {
  const { userId, todayYmd } = useEverydayContext();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (task: TaskRow): Promise<void> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const nextCompleted = !task.completed;
      const { error } = await supabase
        .from('tasks')
        .update({
          completed: nextCompleted,
          completed_on: nextCompleted ? todayYmd : null,
          completed_at: nextCompleted ? new Date().toISOString() : null,
        })
        .eq('id', task.id)
        .eq('user_id', userId);

      if (error) throw new Error(error.message);

      if (nextCompleted && task.recurrence !== 'none') {
        const anchorDate = task.due_on ?? todayYmd;
        const nextDue = getNextRecurringDate(anchorDate, task.recurrence);
        if (nextDue) {
          const { error: spawnErr } = await supabase.from('tasks').insert({
            user_id: userId,
            title: task.title,
            notes: task.notes,
            due_on: nextDue,
            priority: task.priority,
            recurrence: task.recurrence,
          });
          if (spawnErr) throw new Error(spawnErr.message);
        }
      }
    },
    onSuccess: () => {
      if (userId) void queryClient.invalidateQueries({ queryKey: everydayKeys.tasks(userId) });
    },
  });
}

export function useDeleteTaskMutation() {
  const { userId } = useEverydayContext();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (taskId: string): Promise<void> => {
      if (!userId || !supabase) throw new Error('Authentication required');
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)
        .eq('user_id', userId);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      if (userId) void queryClient.invalidateQueries({ queryKey: everydayKeys.tasks(userId) });
    },
  });
}

// ---------------------------------------------------------------------------
// 6. Today Summary Hook (for Home & Everyday Overview)
// ---------------------------------------------------------------------------

export function useEverydayTodaySummary() {
  const { todayYmd } = useEverydayContext();
  const startYmd = shiftLocalDate(todayYmd, -6);

  const ritualsQuery = useRitualsQuery();
  const completionsQuery = useRitualCompletionsQuery(startYmd, todayYmd);
  const focusQuery = useFocusSessionsQuery();
  const tasksQuery = useTasksQuery();

  const todayWeekday = getDayOfWeekFromYmd(todayYmd);
  const activeRituals = (ritualsQuery.data ?? []).filter((r) => !r.archived);
  const scheduledTodayRituals = activeRituals.filter((r) => r.days_of_week.includes(todayWeekday));

  const todayCompletedRitualIds = new Set(
    (completionsQuery.data ?? [])
      .filter((c) => c.completed_on === todayYmd)
      .map((c) => c.ritual_id),
  );

  const todayFocusMinutes = Math.round(
    (focusQuery.data ?? [])
      .filter((s) => s.completed_on === todayYmd && s.mode !== 'short_break' && s.mode !== 'long_break')
      .reduce((sum, s) => sum + s.actual_seconds, 0) / 60,
  );

  const todayTasks = (tasksQuery.data ?? []).filter(
    (t) => (!t.completed && (t.due_on === todayYmd || (t.due_on !== null && t.due_on < todayYmd))) || t.completed_on === todayYmd,
  );

  return {
    todayYmd,
    scheduledTodayRituals,
    todayCompletedRitualIds,
    todayFocusMinutes,
    todayTasks,
    isLoading:
      ritualsQuery.isLoading ||
      completionsQuery.isLoading ||
      focusQuery.isLoading ||
      tasksQuery.isLoading,
    error:
      ritualsQuery.error ??
      completionsQuery.error ??
      focusQuery.error ??
      tasksQuery.error ??
      null,
    refetchAll: () => {
      void ritualsQuery.refetch();
      void completionsQuery.refetch();
      void focusQuery.refetch();
      void tasksQuery.refetch();
    },
  };
}
