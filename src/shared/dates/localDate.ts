import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';
import type { TaskRecurrence } from '@/integrations/supabase/database.types';

const YMD_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function resolveTimezone(timezone: string | null | undefined): string {
  const candidate = timezone?.trim() || 'UTC';
  try {
    Intl.DateTimeFormat(undefined, { timeZone: candidate });
    return candidate;
  } catch {
    return 'UTC';
  }
}

/** Parses a YYYY-MM-DD string into a UTC midnight Date without local timezone shift. */
function parseYmdUtc(ymd: string): Date {
  const match = YMD_PATTERN.exec(ymd);
  if (!match) {
    throw new Error(`Invalid calendar date: ${ymd}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(Date.UTC(year, month, day));
}

function formatUtcDateAsYmd(date: Date): string {
  const y = String(date.getUTCFullYear()).padStart(4, '0');
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Returns YYYY-MM-DD in the user's IANA timezone. */
export function getLocalDateString(timezone: string | null | undefined, date = new Date()): string {
  return formatInTimeZone(date, resolveTimezone(timezone), 'yyyy-MM-dd');
}

/** Returns weekday 0 (Sunday) through 6 (Saturday) for a YYYY-MM-DD string. */
export function getDayOfWeekFromYmd(ymd: string): number {
  return parseYmdUtc(ymd).getUTCDay();
}

/** Returns weekday 0..6 in the user's IANA timezone. */
export function getWeekdayInTimezone(timezone: string | null | undefined, date = new Date()): number {
  return getDayOfWeekFromYmd(getLocalDateString(timezone, date));
}

/** Shifts a YYYY-MM-DD calendar date by deltaDays using UTC calendar arithmetic. */
export function shiftLocalDate(ymd: string, deltaDays: number): string {
  const dt = parseYmdUtc(ymd);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return formatUtcDateAsYmd(dt);
}

/** Returns an ascending list of YYYY-MM-DD strings ending on endYmd (inclusive). */
export function getRecentLocalDates(endYmd: string, count: number): string[] {
  const safeCount = Math.max(1, count);
  const dates: string[] = [];
  for (let i = safeCount - 1; i >= 0; i -= 1) {
    dates.push(shiftLocalDate(endYmd, -i));
  }
  return dates;
}

/** Computes the next due date for a recurring task relative to fromYmd. */
export function getNextRecurringDate(fromYmd: string, recurrence: TaskRecurrence): string | null {
  if (recurrence === 'none') return null;
  if (recurrence === 'daily') return shiftLocalDate(fromYmd, 1);
  if (recurrence === 'weekly') return shiftLocalDate(fromYmd, 7);

  // weekdays: advance 1 day at a time until Mon-Fri (1..5)
  let next = shiftLocalDate(fromYmd, 1);
  for (let i = 0; i < 7; i += 1) {
    const day = getDayOfWeekFromYmd(next);
    if (day >= 1 && day <= 5) {
      return next;
    }
    next = shiftLocalDate(next, 1);
  }
  return next;
}

/** Converts a local YYYY-MM-DD + HH:mm pair in an IANA timezone to an ISO-8601 UTC string. */
export function combineLocalDateAndTimeToIso(
  ymd: string,
  hhmm: string,
  timezone: string | null | undefined,
): string {
  const tz = resolveTimezone(timezone);
  const utcDate = fromZonedTime(`${ymd}T${hhmm}:00`, tz);
  return utcDate.toISOString();
}

/** Formats an ISO timestamp as HH:mm in the user's IANA timezone. */
export function formatTimeInTimezone(iso: string, timezone: string | null | undefined): string {
  return formatInTimeZone(new Date(iso), resolveTimezone(timezone), 'HH:mm');
}

/** Formats a YYYY-MM-DD date as e.g. "Sat, Dec 5". */
export function formatShortDate(ymd: string): string {
  const dt = parseYmdUtc(ymd);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

/** Formats a YYYY-MM-DD date as e.g. "Dec 5, 2026". */
export function formatLongDate(ymd: string): string {
  const dt = parseYmdUtc(ymd);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

/** Formats seconds into MM:SS or H:MM:SS for tabular countdown display. */
export function formatClockSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${String(hours)}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Formats duration in minutes as e.g. "7h 30m" or "45m". */
export function formatDurationMinutes(totalMinutes: number): string {
  const clamped = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  if (h === 0) return `${String(m)}m`;
  if (m === 0) return `${String(h)}h`;
  return `${String(h)}h ${String(m)}m`;
}
