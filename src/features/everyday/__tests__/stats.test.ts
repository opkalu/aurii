import { describe, expect, it } from 'vitest';
import type {
  FocusSessionRow,
  JournalEntryRow,
  RitualCompletionRow,
  RitualRow,
  SleepLogRow,
  TaskRow,
} from '@/integrations/supabase/database.types';
import {
  computeFocusSummary,
  computeJournalSummary,
  computeRitualCadenceSummary,
  computeSleepSummary,
  computeTasksSummary,
} from '../stats';

const DATES = ['2026-12-03', '2026-12-04', '2026-12-05'];

describe('Everyday statistics helpers', () => {
  it('computes ritual cadence rate without counting archived rituals', () => {
    const rituals: RitualRow[] = [
      {
        id: 'r1',
        user_id: 'u1',
        title: 'Morning tea',
        notes: '',
        cadence: 'daily',
        days_of_week: [0, 1, 2, 3, 4, 5, 6],
        time_of_day: 'morning',
        archived: false,
        sort_order: 0,
        created_at: '',
        updated_at: '',
      },
      {
        id: 'r2',
        user_id: 'u1',
        title: 'Retired habit',
        notes: '',
        cadence: 'daily',
        days_of_week: [0, 1, 2, 3, 4, 5, 6],
        time_of_day: 'evening',
        archived: true,
        sort_order: 1,
        created_at: '',
        updated_at: '',
      },
    ];
    const completions: RitualCompletionRow[] = [
      { id: 'c1', user_id: 'u1', ritual_id: 'r1', completed_on: '2026-12-03', note: '', created_at: '' },
      { id: 'c2', user_id: 'u1', ritual_id: 'r1', completed_on: '2026-12-05', note: '', created_at: '' },
    ];

    const res = computeRitualCadenceSummary(rituals, completions, DATES);
    expect(res.activeRitualCount).toBe(1);
    expect(res.scheduledOpportunities).toBe(3);
    expect(res.completedCount).toBe(2);
    expect(res.completionRate).toBe(67);
    expect(res.activeDays).toBe(2);
  });

  it('excludes break sessions from focus minutes summary', () => {
    const sessions: FocusSessionRow[] = [
      {
        id: 'f1',
        user_id: 'u1',
        mode: 'focus',
        label: 'Reading',
        planned_seconds: 1500,
        actual_seconds: 1500,
        soundscape: 'rain',
        completed_on: '2026-12-05',
        started_at: '',
        ended_at: '',
        completed: true,
        created_at: '',
      },
      {
        id: 'f2',
        user_id: 'u1',
        mode: 'short_break',
        label: '',
        planned_seconds: 300,
        actual_seconds: 300,
        soundscape: 'none',
        completed_on: '2026-12-05',
        started_at: '',
        ended_at: '',
        completed: true,
        created_at: '',
      },
    ];

    const res = computeFocusSummary(sessions, DATES);
    expect(res.sessionCount).toBe(1);
    expect(res.totalMinutes).toBe(25);
    expect(res.dailyMinutes[2]).toEqual({ date: '2026-12-05', minutes: 25 });
  });

  it('computes honest sleep averages and returns nulls when empty', () => {
    expect(computeSleepSummary([], DATES)).toMatchObject({
      nightsLogged: 0,
      avgDurationMinutes: null,
      avgQuality: null,
    });

    const logs: SleepLogRow[] = [
      {
        id: 's1',
        user_id: 'u1',
        night_of: '2026-12-04',
        bedtime_at: '',
        wake_at: '',
        duration_minutes: 420,
        quality: 4,
        rested_feeling: 'steady',
        notes: '',
        created_at: '',
        updated_at: '',
      },
      {
        id: 's2',
        user_id: 'u1',
        night_of: '2026-12-05',
        bedtime_at: '',
        wake_at: '',
        duration_minutes: 480,
        quality: 5,
        rested_feeling: 'rested',
        notes: '',
        created_at: '',
        updated_at: '',
      },
    ];

    const res = computeSleepSummary(logs, DATES);
    expect(res.nightsLogged).toBe(2);
    expect(res.avgDurationMinutes).toBe(450);
    expect(res.avgQuality).toBe(4.5);
  });

  it('summarizes journal moods and task counts', () => {
    const entries: JournalEntryRow[] = [
      {
        id: 'j1',
        user_id: 'u1',
        entry_date: '2026-12-05',
        title: 'Dusk',
        content: 'Quiet air.',
        mood: 'calm',
        tags: [],
        created_at: '',
        updated_at: '',
      },
    ];
    const tasks: TaskRow[] = [
      {
        id: 't1',
        user_id: 'u1',
        title: 'Water plants',
        notes: '',
        due_on: '2026-12-04',
        recurrence: 'none',
        priority: 'normal',
        completed: false,
        completed_on: null,
        completed_at: null,
        created_at: '',
        updated_at: '',
      },
      {
        id: 't2',
        user_id: 'u1',
        title: 'Write letter',
        notes: '',
        due_on: '2026-12-05',
        recurrence: 'none',
        priority: 'normal',
        completed: true,
        completed_on: '2026-12-05',
        completed_at: '',
        created_at: '',
        updated_at: '',
      },
    ];

    expect(computeJournalSummary(entries, DATES)).toEqual({
      entryCount: 1,
      moodCounts: [['calm', 1]],
    });
    expect(computeTasksSummary(tasks, DATES, '2026-12-05')).toEqual({
      completedInWindow: 1,
      openCount: 1,
      overdueCount: 1,
    });
  });
});
