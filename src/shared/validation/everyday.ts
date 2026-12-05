import { z } from 'zod';
import type {
  FocusMode,
  JournalMood,
  RitualCadence,
  RitualTimeOfDay,
  SleepRestedFeeling,
  SoundscapeId,
  TaskPriority,
  TaskRecurrence,
} from '@/integrations/supabase/database.types';

export const RITUAL_CADENCE_OPTIONS: Array<{ value: RitualCadence; label: string }> = [
  { value: 'daily', label: 'Every day' },
  { value: 'weekdays', label: 'Weekdays' },
  { value: 'weekends', label: 'Weekends' },
  { value: 'custom', label: 'Custom days' },
];

export const RITUAL_TIME_OPTIONS: Array<{ value: RitualTimeOfDay; label: string }> = [
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
  { value: 'anytime', label: 'Anytime' },
];

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export const FOCUS_PRESETS: Array<{ mode: FocusMode; label: string; minutes: number }> = [
  { mode: 'focus', label: 'Steady Focus', minutes: 25 },
  { mode: 'short_break', label: 'Short Rest', minutes: 5 },
  { mode: 'long_break', label: 'Long Rest', minutes: 15 },
  { mode: 'custom', label: 'Deep Work', minutes: 50 },
];

export const SOUNDSCAPE_OPTIONS: Array<{ value: SoundscapeId; label: string }> = [
  { value: 'none', label: 'Silence' },
  { value: 'rain', label: 'Soft Rain' },
  { value: 'forest', label: 'Pine Wind' },
  { value: 'hearth', label: 'Warm Hearth' },
  { value: 'river', label: 'Quiet River' },
];

export const JOURNAL_MOOD_OPTIONS: Array<{ value: JournalMood; label: string }> = [
  { value: 'calm', label: 'Calm' },
  { value: 'grateful', label: 'Grateful' },
  { value: 'reflective', label: 'Reflective' },
  { value: 'quiet', label: 'Quiet' },
  { value: 'energized', label: 'Energized' },
  { value: 'heavy', label: 'Heavy' },
];

export const SLEEP_RESTED_OPTIONS: Array<{ value: SleepRestedFeeling; label: string }> = [
  { value: 'rested', label: 'Rested' },
  { value: 'steady', label: 'Steady' },
  { value: 'groggy', label: 'Groggy' },
  { value: 'restless', label: 'Restless' },
];

export const TASK_PRIORITY_OPTIONS: Array<{ value: TaskPriority; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High' },
];

export const TASK_RECURRENCE_OPTIONS: Array<{ value: TaskRecurrence; label: string }> = [
  { value: 'none', label: 'Once' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekdays', label: 'Weekdays' },
  { value: 'weekly', label: 'Weekly' },
];

export function daysForCadence(cadence: RitualCadence, customDays?: number[]): number[] {
  if (cadence === 'daily') return [0, 1, 2, 3, 4, 5, 6];
  if (cadence === 'weekdays') return [1, 2, 3, 4, 5];
  if (cadence === 'weekends') return [0, 6];
  const unique = Array.from(new Set(customDays ?? [])).filter((d) => d >= 0 && d <= 6);
  return unique.length > 0 ? unique.sort((a, b) => a - b) : [0, 1, 2, 3, 4, 5, 6];
}

export const ritualFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Give this ritual a name.')
    .max(80, 'Keep the ritual title under 80 characters.'),
  notes: z.string().trim().max(240, 'Notes must be 240 characters or fewer.'),
  cadence: z.enum(['daily', 'weekdays', 'weekends', 'custom']),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1, 'Choose at least one day.'),
  timeOfDay: z.enum(['morning', 'afternoon', 'evening', 'anytime']),
});

export type RitualFormValues = z.infer<typeof ritualFormSchema>;

export const journalFormSchema = z.object({
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid date.'),
  title: z.string().trim().max(120, 'Title must be 120 characters or fewer.'),
  content: z
    .string()
    .trim()
    .min(1, 'Write at least a few words before saving.')
    .max(20000, 'Entry exceeds the 20,000 character limit.'),
  mood: z.enum(['calm', 'grateful', 'reflective', 'heavy', 'energized', 'quiet', '']).optional(),
  tagsText: z.string().max(240),
});

export type JournalFormValues = z.infer<typeof journalFormSchema>;

export function parseTagsInput(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t.length > 0 && t.length <= 24),
    ),
  ).slice(0, 8);
}

export const sleepLogFormSchema = z.object({
  nightOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid night date.'),
  bedtimeTime: z.string().regex(/^\d{2}:\d{2}$/, 'Enter bedtime (HH:MM).'),
  wakeTime: z.string().regex(/^\d{2}:\d{2}$/, 'Enter wake time (HH:MM).'),
  quality: z.number().int().min(1).max(5),
  restedFeeling: z.enum(['rested', 'steady', 'groggy', 'restless']),
  notes: z.string().trim().max(500, 'Notes must be 500 characters or fewer.'),
});

export type SleepLogFormValues = z.infer<typeof sleepLogFormSchema>;

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Task title is required.')
    .max(120, 'Keep the title under 120 characters.'),
  notes: z.string().trim().max(500, 'Notes must be 500 characters or fewer.'),
  dueOn: z
    .string()
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Choose a valid due date.'),
  priority: z.enum(['low', 'normal', 'high']),
  recurrence: z.enum(['none', 'daily', 'weekdays', 'weekly']),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;
