import { useMemo, useState } from 'react';
import { EmptyState, Skeleton } from '@/shared/components';
import { formatDurationMinutes, getRecentLocalDates } from '@/shared/dates/localDate';
import { cn } from '@/shared/lib/cn';
import { EverydayHeader } from './components/EverydayChrome';
import {
  useEverydayContext,
  useFocusSessionsQuery,
  useJournalEntriesQuery,
  useRitualCompletionsQuery,
  useRitualsQuery,
  useSleepLogsQuery,
  useTasksQuery,
} from './queries';
import {
  computeFocusSummary,
  computeJournalSummary,
  computeRitualCadenceSummary,
  computeSleepSummary,
  computeTasksSummary,
} from './stats';

type WindowDays = 7 | 30 | 90;

export function StatisticsPage() {
  const { todayYmd } = useEverydayContext();
  const [windowDays, setWindowDays] = useState<WindowDays>(7);

  const windowDates = useMemo(() => getRecentLocalDates(todayYmd, windowDays), [todayYmd, windowDays]);
  const startYmd = windowDates[0] ?? todayYmd;

  const ritualsQuery = useRitualsQuery();
  const completionsQuery = useRitualCompletionsQuery(startYmd, todayYmd);
  const focusQuery = useFocusSessionsQuery();
  const journalQuery = useJournalEntriesQuery();
  const sleepQuery = useSleepLogsQuery();
  const tasksQuery = useTasksQuery();

  const rituals = useMemo(() => ritualsQuery.data ?? [], [ritualsQuery.data]);
  const completions = useMemo(() => completionsQuery.data ?? [], [completionsQuery.data]);
  const sessions = useMemo(() => focusQuery.data ?? [], [focusQuery.data]);
  const entries = useMemo(() => journalQuery.data ?? [], [journalQuery.data]);
  const sleepLogs = useMemo(() => sleepQuery.data ?? [], [sleepQuery.data]);
  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);

  const ritualStats = useMemo(
    () => computeRitualCadenceSummary(rituals, completions, windowDates),
    [rituals, completions, windowDates],
  );
  const focusStats = useMemo(() => computeFocusSummary(sessions, windowDates), [sessions, windowDates]);
  const sleepStats = useMemo(() => computeSleepSummary(sleepLogs, windowDates), [sleepLogs, windowDates]);
  const journalStats = useMemo(() => computeJournalSummary(entries, windowDates), [entries, windowDates]);
  const taskStats = useMemo(
    () => computeTasksSummary(tasks, windowDates, todayYmd),
    [tasks, windowDates, todayYmd],
  );

  const isLoading =
    ritualsQuery.isLoading ||
    completionsQuery.isLoading ||
    focusQuery.isLoading ||
    journalQuery.isLoading ||
    sleepQuery.isLoading ||
    tasksQuery.isLoading;

  const hasAnyRecords =
    rituals.length > 0 ||
    completions.length > 0 ||
    sessions.length > 0 ||
    entries.length > 0 ||
    sleepLogs.length > 0 ||
    tasks.length > 0;

  const chartDays = focusStats.dailyMinutes.slice(-14);
  const maxFocusMin = Math.max(30, ...chartDays.map((d) => d.minutes));

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <EverydayHeader
        subtool="statistics"
        title="Life Statistics"
        subtitle="Neutral summaries drawn strictly from your real recorded logs."
        heroAlt="A naturalist observation ledger showing measured bar graphs and a brass hand lens on an oak table"
      />

      <div className="auri-chip-group" role="tablist" aria-label="Statistics time window">
        {([7, 30, 90] as WindowDays[]).map((days) => (
          <button
            key={days}
            type="button"
            role="tab"
            aria-selected={windowDays === days}
            className={cn('auri-chip', windowDays === days && 'auri-chip--active')}
            onClick={() => {
              setWindowDays(days);
            }}
          >
            Last {days} days
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="auri-stat-grid" aria-busy="true">
          <Skeleton height="100px" radius="lg" />
          <Skeleton height="100px" radius="lg" />
          <Skeleton height="100px" radius="lg" />
        </div>
      ) : !hasAnyRecords ? (
        <section className="auri-surface" style={{ padding: 'var(--space-6)' }}>
          <EmptyState
            imageSrc="/assets/empty/empty-statistics.svg"
            imageAlt="Three quiet chart columns awaiting your first records"
            title="No records to summarize yet"
            description="Complete a ritual, run a focus timer, write a journal page, or log sleep to populate your observations."
          />
        </section>
      ) : (
        <>
          <section aria-label="Overview metrics" className="auri-stat-grid">
            <div className="auri-stat-card">
              <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                Ritual completions
              </span>
              <strong className="auri-heading-lg auri-tabular">
                {ritualStats.completedCount}
                {ritualStats.completionRate !== null ? ` (${String(ritualStats.completionRate)}%)` : ''}
              </strong>
              <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                Across {ritualStats.activeDays} active days
              </span>
            </div>

            <div className="auri-stat-card">
              <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                Focus logged
              </span>
              <strong className="auri-heading-lg auri-tabular">
                {formatDurationMinutes(focusStats.totalMinutes)}
              </strong>
              <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                {focusStats.sessionCount} sessions
              </span>
            </div>

            <div className="auri-stat-card">
              <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                Average sleep
              </span>
              <strong className="auri-heading-lg auri-tabular">
                {sleepStats.avgDurationMinutes !== null
                  ? formatDurationMinutes(sleepStats.avgDurationMinutes)
                  : '—'}
              </strong>
              <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                {sleepStats.nightsLogged} nights logged
                {sleepStats.avgQuality !== null ? ` · ${String(sleepStats.avgQuality)}/5 quality` : ''}
              </span>
            </div>

            <div className="auri-stat-card">
              <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                Journal pages
              </span>
              <strong className="auri-heading-lg auri-tabular">{journalStats.entryCount}</strong>
              <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                {journalStats.moodCounts[0]
                  ? `Most noted mood: ${journalStats.moodCounts[0][0]}`
                  : 'No mood tags recorded'}
              </span>
            </div>

            <div className="auri-stat-card">
              <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                Tasks completed
              </span>
              <strong className="auri-heading-lg auri-tabular">{taskStats.completedInWindow}</strong>
              <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                {taskStats.openCount} open ({taskStats.overdueCount} carried over)
              </span>
            </div>
          </section>

          <section className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              <h2 className="auri-heading-md">Daily focus minutes (recent 14 days)</h2>
              <span className="auri-text-muted auri-tabular" style={{ fontSize: 'var(--text-xs)' }}>
                Scale max: {maxFocusMin}m
              </span>
            </div>
            <svg
              viewBox="0 0 600 160"
              role="img"
              aria-label="Daily focus minutes over recent 14 days"
              style={{ width: '100%', height: 'auto', maxHeight: '190px' }}
            >
              <line x1="20" y1="126" x2="580" y2="126" stroke="#D6C7A8" strokeWidth="2" />
              {chartDays.map((day, idx) => {
                const x = 28 + idx * 39;
                const barH = day.minutes > 0 ? Math.max(6, Math.round((day.minutes / maxFocusMin) * 96)) : 0;
                const y = 126 - barH;
                return (
                  <g key={day.date}>
                    {barH > 0 ? (
                      <rect x={x} y={y} width="24" height={barH} rx="4" fill="#2F4A36" />
                    ) : (
                      <rect x={x} y="122" width="24" height="4" rx="2" fill="#D6C7A8" />
                    )}
                    {idx % 2 === 0 ? (
                      <text x={x + 12} y="144" textAnchor="middle" fill="#5C5348" fontSize="10">
                        {day.date.slice(5)}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </svg>
          </section>

          {journalStats.moodCounts.length > 0 ? (
            <section className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-3)' }}>
              <h2 className="auri-heading-md">Journal mood distribution</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                {journalStats.moodCounts.map(([mood, count]) => (
                  <span key={mood} className="auri-badge auri-badge--accent auri-tabular">
                    {mood}: {count}
                  </span>
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
