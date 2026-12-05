import type {
  FocusSessionRow,
  JournalEntryRow,
  JournalMood,
  RitualCompletionRow,
  RitualRow,
  SleepLogRow,
  TaskRow,
} from '@/integrations/supabase/database.types';
import { getDayOfWeekFromYmd } from '@/shared/dates/localDate';

export function isRitualScheduledOnDay(ritual: Pick<RitualRow, 'archived' | 'days_of_week'>, ymd: string): boolean {
  if (ritual.archived) return false;
  const weekday = getDayOfWeekFromYmd(ymd);
  return ritual.days_of_week.includes(weekday);
}

export function computeRitualCadenceSummary(
  rituals: RitualRow[],
  completions: RitualCompletionRow[],
  dates: string[],
) {
  const activeRituals = rituals.filter((r) => !r.archived);
  const completionKeySet = new Set(completions.map((c) => `${c.ritual_id}:${c.completed_on}`));
  const activeDaysSet = new Set<string>();

  let scheduledOpportunities = 0;
  let completedCount = 0;

  for (const ymd of dates) {
    for (const ritual of activeRituals) {
      if (isRitualScheduledOnDay(ritual, ymd)) {
        scheduledOpportunities += 1;
        if (completionKeySet.has(`${ritual.id}:${ymd}`)) {
          completedCount += 1;
          activeDaysSet.add(ymd);
        }
      }
    }
  }

  const completionRate =
    scheduledOpportunities > 0 ? Math.round((completedCount / scheduledOpportunities) * 100) : null;

  return {
    activeRitualCount: activeRituals.length,
    scheduledOpportunities,
    completedCount,
    completionRate,
    activeDays: activeDaysSet.size,
  };
}

export function computeFocusSummary(sessions: FocusSessionRow[], dates: string[]) {
  const dateSet = new Set(dates);
  const perDaySeconds = new Map<string, number>();
  for (const d of dates) {
    perDaySeconds.set(d, 0);
  }

  let totalSeconds = 0;
  let sessionCount = 0;

  for (const session of sessions) {
    if (!dateSet.has(session.completed_on)) continue;
    if (session.mode === 'short_break' || session.mode === 'long_break') continue;
    sessionCount += 1;
    totalSeconds += session.actual_seconds;
    perDaySeconds.set(
      session.completed_on,
      (perDaySeconds.get(session.completed_on) ?? 0) + session.actual_seconds,
    );
  }

  return {
    totalMinutes: Math.round(totalSeconds / 60),
    sessionCount,
    dailyMinutes: dates.map((date) => ({
      date,
      minutes: Math.round((perDaySeconds.get(date) ?? 0) / 60),
    })),
  };
}

export function computeSleepSummary(logs: SleepLogRow[], dates: string[]) {
  const dateSet = new Set(dates);
  const byNight = new Map<string, SleepLogRow>();
  const windowLogs: SleepLogRow[] = [];

  for (const log of logs) {
    if (dateSet.has(log.night_of)) {
      byNight.set(log.night_of, log);
      windowLogs.push(log);
    }
  }

  const nightsLogged = windowLogs.length;
  const avgDurationMinutes =
    nightsLogged > 0
      ? Math.round(windowLogs.reduce((sum, l) => sum + l.duration_minutes, 0) / nightsLogged)
      : null;
  const avgQuality =
    nightsLogged > 0
      ? Number((windowLogs.reduce((sum, l) => sum + l.quality, 0) / nightsLogged).toFixed(1))
      : null;

  return {
    nightsLogged,
    avgDurationMinutes,
    avgQuality,
    dailySleep: dates.map((date) => {
      const log = byNight.get(date);
      return {
        date,
        durationMinutes: log ? log.duration_minutes : 0,
        quality: log ? log.quality : null,
      };
    }),
  };
}

export function computeJournalSummary(entries: JournalEntryRow[], dates: string[]) {
  const dateSet = new Set(dates);
  const moodCounts = new Map<JournalMood, number>();
  let entryCount = 0;

  for (const entry of entries) {
    if (!dateSet.has(entry.entry_date)) continue;
    entryCount += 1;
    if (entry.mood) {
      moodCounts.set(entry.mood, (moodCounts.get(entry.mood) ?? 0) + 1);
    }
  }

  return {
    entryCount,
    moodCounts: Array.from(moodCounts.entries()).sort((a, b) => b[1] - a[1]),
  };
}

export function computeTasksSummary(tasks: TaskRow[], dates: string[], todayYmd: string) {
  const dateSet = new Set(dates);
  let completedInWindow = 0;
  let openCount = 0;
  let overdueCount = 0;

  for (const task of tasks) {
    if (task.completed) {
      if (task.completed_on && dateSet.has(task.completed_on)) {
        completedInWindow += 1;
      }
    } else {
      openCount += 1;
      if (task.due_on && task.due_on < todayYmd) {
        overdueCount += 1;
      }
    }
  }

  return {
    completedInWindow,
    openCount,
    overdueCount,
  };
}
