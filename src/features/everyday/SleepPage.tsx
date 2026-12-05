import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  Button,
  EmptyState,
  InlineFeedback,
  SelectInput,
  Skeleton,
  TextArea,
  TextInput,
} from '@/shared/components';
import {
  combineLocalDateAndTimeToIso,
  formatDurationMinutes,
  formatShortDate,
  formatTimeInTimezone,
  getRecentLocalDates,
  shiftLocalDate,
} from '@/shared/dates/localDate';
import { DeleteIcon } from '@/shared/icons';
import {
  SLEEP_RESTED_OPTIONS,
  sleepLogFormSchema,
  type SleepLogFormValues,
} from '@/shared/validation/everyday';
import { EverydayHeader } from './components/EverydayChrome';
import {
  useDeleteSleepLogMutation,
  useEverydayContext,
  useSleepLogsQuery,
  useUpsertSleepLogMutation,
} from './queries';
import { computeSleepSummary } from './stats';

export function SleepPage() {
  const { timezone, todayYmd } = useEverydayContext();
  const logsQuery = useSleepLogsQuery();
  const upsertLog = useUpsertSleepLogMutation();
  const deleteLog = useDeleteSleepLogMutation();

  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const form = useForm<SleepLogFormValues>({
    resolver: zodResolver(sleepLogFormSchema),
    defaultValues: {
      nightOf: todayYmd,
      bedtimeTime: '22:45',
      wakeTime: '07:00',
      quality: 4,
      restedFeeling: 'steady',
      notes: '',
    },
  });

  const logs = useMemo(() => logsQuery.data ?? [], [logsQuery.data]);
  const recent7Days = useMemo(() => getRecentLocalDates(todayYmd, 7), [todayYmd]);
  const summary = useMemo(() => computeSleepSummary(logs, recent7Days), [logs, recent7Days]);

  const onSubmit = async (values: SleepLogFormValues) => {
    setErrorMsg(null);
    setSavedMsg(null);

    // If bedtime HH:MM is later than wake HH:MM (e.g. 22:45 -> 07:00), bedtime occurred the prior evening.
    const bedDateYmd =
      values.bedtimeTime > values.wakeTime ? shiftLocalDate(values.nightOf, -1) : values.nightOf;

    const bedtimeIso = combineLocalDateAndTimeToIso(bedDateYmd, values.bedtimeTime, timezone);
    const wakeIso = combineLocalDateAndTimeToIso(values.nightOf, values.wakeTime, timezone);
    const diffMinutes = Math.round((new Date(wakeIso).getTime() - new Date(bedtimeIso).getTime()) / 60000);

    if (diffMinutes <= 0 || diffMinutes > 1440) {
      setErrorMsg('Wake time must be within 24 hours after bedtime.');
      return;
    }

    try {
      await upsertLog.mutateAsync({
        night_of: values.nightOf,
        bedtime_at: bedtimeIso,
        wake_at: wakeIso,
        duration_minutes: diffMinutes,
        quality: values.quality,
        rested_feeling: values.restedFeeling,
        notes: values.notes,
      });
      setSavedMsg(`Saved ${formatDurationMinutes(diffMinutes)} for ${formatShortDate(values.nightOf)}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save sleep log.');
    }
  };

  const maxChartMinutes = Math.max(
    480,
    ...summary.dailySleep.map((d) => d.durationMinutes),
  );

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <EverydayHeader
        subtool="sleep"
        title="Sleep Journal"
        subtitle="Overnight sleep log and honest consistency trends in your local timezone."
        heroAlt="A dusk bedroom window overlooking pine ridges and a crescent moon beside a quilted bench and warm lantern"
      />

      {errorMsg ? <InlineFeedback tone="danger">{errorMsg}</InlineFeedback> : null}
      {savedMsg ? <InlineFeedback tone="success">{savedMsg}</InlineFeedback> : null}

      <section aria-label="7-night sleep summary" className="auri-stat-grid">
        <div className="auri-stat-card">
          <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
            7-night average
          </span>
          <strong className="auri-heading-lg auri-tabular">
            {summary.avgDurationMinutes !== null ? formatDurationMinutes(summary.avgDurationMinutes) : '—'}
          </strong>
        </div>
        <div className="auri-stat-card">
          <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
            Average quality
          </span>
          <strong className="auri-heading-lg auri-tabular">
            {summary.avgQuality !== null ? `${String(summary.avgQuality)} / 5` : '—'}
          </strong>
        </div>
        <div className="auri-stat-card">
          <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
            Nights logged (7d)
          </span>
          <strong className="auri-heading-lg auri-tabular">{summary.nightsLogged} / 7</strong>
        </div>
      </section>

      <section aria-label="Log a night of sleep" className="auri-surface" style={{ padding: 'var(--space-6)' }}>
        <form
          onSubmit={(e) => {
            void form.handleSubmit(onSubmit)(e);
          }}
          style={{ display: 'grid', gap: 'var(--space-4)' }}
        >
          <h2 className="auri-heading-md">Log or update sleep</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 'var(--space-4)' }}>
            <TextInput
              label="Morning date"
              type="date"
              error={form.formState.errors.nightOf?.message}
              {...form.register('nightOf')}
            />
            <TextInput
              label="Bedtime"
              type="time"
              error={form.formState.errors.bedtimeTime?.message}
              {...form.register('bedtimeTime')}
            />
            <TextInput
              label="Wake time"
              type="time"
              error={form.formState.errors.wakeTime?.message}
              {...form.register('wakeTime')}
            />
            <SelectInput
              label="Quality (1–5)"
              {...form.register('quality', { valueAsNumber: true })}
            >
              <option value={5}>5 — Deep &amp; restorative</option>
              <option value={4}>4 — Good rest</option>
              <option value={3}>3 — Steady</option>
              <option value={2}>2 — Light / interrupted</option>
              <option value={1}>1 — Very restless</option>
            </SelectInput>
            <SelectInput label="Morning feeling" {...form.register('restedFeeling')}>
              {SLEEP_RESTED_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </SelectInput>
          </div>

          <TextArea
            label="Notes (optional)"
            rows={2}
            placeholder="Rain on the roof, woke once around 04:00."
            error={form.formState.errors.notes?.message}
            {...form.register('notes')}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="submit" loading={form.formState.isSubmitting}>
              Save sleep log
            </Button>
          </div>
        </form>
      </section>

      <section aria-label="7-night duration chart" className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-4)' }}>
        <h2 className="auri-heading-md">Last 7 nights</h2>
        {logsQuery.isLoading ? (
          <Skeleton height="150px" radius="md" />
        ) : logs.length === 0 ? (
          <EmptyState
            imageSrc="/assets/empty/empty-sleep.svg"
            imageAlt="A quiet crescent moon above calm hills"
            title="No sleep logs yet"
            description="Record your bedtime and wake time to see your true duration trend."
          />
        ) : (
          <>
            <svg
              viewBox="0 0 560 150"
              role="img"
              aria-label="Bar chart of sleep duration over the last 7 nights"
              style={{ width: '100%', height: 'auto', maxHeight: '180px' }}
            >
              <line x1="24" y1="116" x2="536" y2="116" stroke="#D6C7A8" strokeWidth="2" />
              {summary.dailySleep.map((day, idx) => {
                const x = 44 + idx * 72;
                const barH = day.durationMinutes > 0 ? Math.max(8, Math.round((day.durationMinutes / maxChartMinutes) * 88)) : 0;
                const y = 116 - barH;
                return (
                  <g key={day.date}>
                    {barH > 0 ? (
                      <rect x={x} y={y} width="36" height={barH} rx="6" fill="#5E6B3A" />
                    ) : (
                      <rect x={x} y="112" width="36" height="4" rx="2" fill="#D6C7A8" />
                    )}
                    <text x={x + 18} y="136" textAnchor="middle" fill="#5C5348" fontSize="11">
                      {day.date.slice(5)}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="auri-row-list">
              {logs.slice(0, 14).map((log) => (
                <div key={log.id} className="auri-row-item">
                  <div style={{ display: 'grid', gap: '2px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                      <strong>{formatShortDate(log.night_of)}</strong>
                      <span className="auri-badge auri-tabular">{formatDurationMinutes(log.duration_minutes)}</span>
                      <span className="auri-badge">Quality {log.quality}/5</span>
                      <span className="auri-badge auri-badge--accent">{log.rested_feeling}</span>
                    </div>
                    <span className="auri-text-muted auri-tabular" style={{ fontSize: 'var(--text-xs)' }}>
                      {formatTimeInTimezone(log.bedtime_at, timezone)} → {formatTimeInTimezone(log.wake_at, timezone)}
                      {log.notes ? ` · ${log.notes}` : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="auri-icon-btn"
                    aria-label={`Delete sleep log for ${log.night_of}`}
                    onClick={() => {
                      void deleteLog.mutateAsync(log.id);
                    }}
                  >
                    <DeleteIcon size={16} />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
