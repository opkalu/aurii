import { describe, expect, it } from 'vitest';
import {
  combineLocalDateAndTimeToIso,
  formatClockSeconds,
  formatDurationMinutes,
  formatTimeInTimezone,
  getDayOfWeekFromYmd,
  getLocalDateString,
  getNextRecurringDate,
  getRecentLocalDates,
  shiftLocalDate,
} from '../localDate';

describe('localDate utilities', () => {
  it('formats local date in the requested IANA timezone and falls back safely', () => {
    const instant = new Date('2026-12-05T03:30:00.000Z');
    expect(getLocalDateString('America/New_York', instant)).toBe('2026-12-04');
    expect(getLocalDateString('Asia/Tokyo', instant)).toBe('2026-12-05');
    expect(getLocalDateString('Invalid/Zone', instant)).toBe('2026-12-05');
  });

  it('shifts calendar dates across month and year boundaries without DST drift', () => {
    expect(shiftLocalDate('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftLocalDate('2026-03-01', -1)).toBe('2026-02-28');
    expect(getRecentLocalDates('2026-12-05', 3)).toEqual(['2026-12-03', '2026-12-04', '2026-12-05']);
  });

  it('computes next recurring task dates including weekday skips', () => {
    // 2026-12-04 is Friday (5)
    expect(getDayOfWeekFromYmd('2026-12-04')).toBe(5);
    expect(getNextRecurringDate('2026-12-04', 'none')).toBeNull();
    expect(getNextRecurringDate('2026-12-04', 'daily')).toBe('2026-12-05');
    expect(getNextRecurringDate('2026-12-04', 'weekdays')).toBe('2026-12-07');
    expect(getNextRecurringDate('2026-12-04', 'weekly')).toBe('2026-12-11');
  });

  it('converts local date + time in a timezone to ISO and back', () => {
    const iso = combineLocalDateAndTimeToIso('2026-12-05', '22:45', 'America/New_York');
    expect(formatTimeInTimezone(iso, 'America/New_York')).toBe('22:45');
  });

  it('formats clock seconds and duration minutes cleanly', () => {
    expect(formatClockSeconds(0)).toBe('00:00');
    expect(formatClockSeconds(1500)).toBe('25:00');
    expect(formatClockSeconds(3665)).toBe('1:01:05');
    expect(formatDurationMinutes(45)).toBe('45m');
    expect(formatDurationMinutes(480)).toBe('8h');
    expect(formatDurationMinutes(465)).toBe('7h 45m');
  });
});
