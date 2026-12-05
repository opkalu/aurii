import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import type { RitualRow } from '@/integrations/supabase/database.types';
import {
  Button,
  Dialog,
  EmptyState,
  InlineFeedback,
  SelectInput,
  Skeleton,
  TextArea,
  TextInput,
} from '@/shared/components';
import { getRecentLocalDates, shiftLocalDate } from '@/shared/dates/localDate';
import { AddIcon, CheckIcon, DeleteIcon, EditIcon } from '@/shared/icons';
import { cn } from '@/shared/lib/cn';
import {
  daysForCadence,
  RITUAL_CADENCE_OPTIONS,
  RITUAL_TIME_OPTIONS,
  ritualFormSchema,
  WEEKDAY_LABELS,
  type RitualFormValues,
} from '@/shared/validation/everyday';
import { EverydayHeader } from './components/EverydayChrome';
import {
  useCreateRitualMutation,
  useDeleteRitualMutation,
  useEverydayContext,
  useRitualCompletionsQuery,
  useRitualsQuery,
  useToggleRitualCompletionMutation,
  useUpdateRitualMutation,
} from './queries';
import { computeRitualCadenceSummary, isRitualScheduledOnDay } from './stats';

const TIME_LABELS: Record<RitualRow['time_of_day'], string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
  anytime: 'Anytime',
};

export function RitualsPage() {
  const { todayYmd } = useEverydayContext();
  const recent7Days = useMemo(() => getRecentLocalDates(todayYmd, 7), [todayYmd]);
  const windowStart = recent7Days[0] ?? shiftLocalDate(todayYmd, -6);

  const ritualsQuery = useRitualsQuery();
  const completionsQuery = useRitualCompletionsQuery(windowStart, todayYmd);
  const createRitual = useCreateRitualMutation();
  const updateRitual = useUpdateRitualMutation();
  const deleteRitual = useDeleteRitualMutation();
  const toggleCompletion = useToggleRitualCompletionMutation();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRitual, setEditingRitual] = useState<RitualRow | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const form = useForm<RitualFormValues>({
    resolver: zodResolver(ritualFormSchema),
    defaultValues: {
      title: '',
      notes: '',
      cadence: 'daily',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      timeOfDay: 'morning',
    },
  });

  const watchedCadence = useWatch({ control: form.control, name: 'cadence' });
  const watchedDays = useWatch({ control: form.control, name: 'daysOfWeek' });

  const rituals = useMemo(() => ritualsQuery.data ?? [], [ritualsQuery.data]);
  const completions = useMemo(() => completionsQuery.data ?? [], [completionsQuery.data]);

  const completionSet = useMemo(
    () => new Set(completions.map((c) => `${c.ritual_id}:${c.completed_on}`)),
    [completions],
  );

  const visibleRituals = useMemo(
    () => rituals.filter((r) => (showArchived ? r.archived : !r.archived)),
    [rituals, showArchived],
  );

  const summary = useMemo(
    () => computeRitualCadenceSummary(rituals, completions, recent7Days),
    [rituals, completions, recent7Days],
  );

  const openCreateDialog = () => {
    setEditingRitual(null);
    setFeedbackError(null);
    form.reset({
      title: '',
      notes: '',
      cadence: 'daily',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      timeOfDay: 'morning',
    });
    setDialogOpen(true);
  };

  const openEditDialog = (ritual: RitualRow) => {
    setEditingRitual(ritual);
    setFeedbackError(null);
    form.reset({
      title: ritual.title,
      notes: ritual.notes,
      cadence: ritual.cadence,
      daysOfWeek: ritual.days_of_week,
      timeOfDay: ritual.time_of_day,
    });
    setDialogOpen(true);
  };

  const handleCadenceChange = (cadence: RitualRow['cadence']) => {
    form.setValue('cadence', cadence, { shouldValidate: true });
    form.setValue('daysOfWeek', daysForCadence(cadence, watchedDays), { shouldValidate: true });
  };

  const handleToggleDay = (day: number) => {
    const exists = watchedDays.includes(day);
    const next = exists ? watchedDays.filter((d) => d !== day) : [...watchedDays, day].sort((a, b) => a - b);
    form.setValue('cadence', 'custom', { shouldValidate: true });
    form.setValue('daysOfWeek', next, { shouldValidate: true });
  };

  const onSubmit = async (values: RitualFormValues) => {
    setFeedbackError(null);
    const days = daysForCadence(values.cadence, values.daysOfWeek);
    try {
      if (editingRitual) {
        await updateRitual.mutateAsync({
          id: editingRitual.id,
          patch: {
            title: values.title,
            notes: values.notes,
            cadence: values.cadence,
            days_of_week: days,
            time_of_day: values.timeOfDay,
          },
        });
      } else {
        await createRitual.mutateAsync({
          title: values.title,
          notes: values.notes,
          cadence: values.cadence,
          days_of_week: days,
          time_of_day: values.timeOfDay,
        });
      }
      setDialogOpen(false);
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Could not save ritual.');
    }
  };

  const handleToggleToday = async (ritual: RitualRow) => {
    setFeedbackError(null);
    const completed = completionSet.has(`${ritual.id}:${todayYmd}`);
    try {
      await toggleCompletion.mutateAsync({
        ritualId: ritual.id,
        completedOn: todayYmd,
        currentlyCompleted: completed,
      });
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Could not update completion.');
    }
  };

  const handleArchiveToggle = async (ritual: RitualRow) => {
    setFeedbackError(null);
    try {
      await updateRitual.mutateAsync({
        id: ritual.id,
        patch: { archived: !ritual.archived },
      });
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Could not update ritual.');
    }
  };

  const handleDelete = async (ritual: RitualRow) => {
    setFeedbackError(null);
    try {
      await deleteRitual.mutateAsync(ritual.id);
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Could not delete ritual.');
    }
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <EverydayHeader
        subtool="rituals"
        title="Rituals"
        subtitle="Gentle habit cadence without streak guilt. Check off what fits your day."
        heroAlt="An oak apothecary counter with a clay teapot, stoneware bowl, brass sand timer, and pressed botanical study"
      />

      {feedbackError ? <InlineFeedback tone="danger">{feedbackError}</InlineFeedback> : null}
      {ritualsQuery.error ? (
        <InlineFeedback tone="danger">
          {ritualsQuery.error instanceof Error ? ritualsQuery.error.message : 'Could not load rituals.'}
        </InlineFeedback>
      ) : null}

      <section aria-label="7-day ritual summary" className="auri-stat-grid">
        <div className="auri-stat-card">
          <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
            Active rituals
          </span>
          <strong className="auri-heading-lg auri-tabular">{summary.activeRitualCount}</strong>
        </div>
        <div className="auri-stat-card">
          <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
            7-day completions
          </span>
          <strong className="auri-heading-lg auri-tabular">
            {summary.completedCount}
            {summary.scheduledOpportunities > 0 ? ` / ${String(summary.scheduledOpportunities)}` : ''}
          </strong>
        </div>
        <div className="auri-stat-card">
          <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
            Active days this week
          </span>
          <strong className="auri-heading-lg auri-tabular">{summary.activeDays} / 7</strong>
        </div>
      </section>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
        <div className="auri-chip-group" role="tablist" aria-label="Ritual filter">
          <button
            type="button"
            role="tab"
            aria-selected={!showArchived}
            className={cn('auri-chip', !showArchived && 'auri-chip--active')}
            onClick={() => {
              setShowArchived(false);
            }}
          >
            Active
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={showArchived}
            className={cn('auri-chip', showArchived && 'auri-chip--active')}
            onClick={() => {
              setShowArchived(true);
            }}
          >
            Archived
          </button>
        </div>

        <Button variant="primary" onClick={openCreateDialog}>
          <AddIcon size={16} />
          <span>New ritual</span>
        </Button>
      </div>

      {ritualsQuery.isLoading || completionsQuery.isLoading ? (
        <div style={{ display: 'grid', gap: 'var(--space-3)' }} aria-busy="true">
          <Skeleton height="84px" radius="lg" />
          <Skeleton height="84px" radius="lg" />
        </div>
      ) : visibleRituals.length === 0 ? (
        <section className="auri-surface" style={{ padding: 'var(--space-6)' }}>
          <EmptyState
            imageSrc="/assets/empty/empty-rituals.svg"
            imageAlt="An empty ceramic bowl beside a fresh sage leaf sprig"
            title={showArchived ? 'No archived rituals' : 'No rituals yet'}
            description={
              showArchived
                ? 'Rituals you pause or retire will rest here without losing their history.'
                : 'Add a quiet daily anchor—tea on the porch, a walk, or ten slow breaths.'
            }
            action={
              !showArchived ? (
                <Button variant="secondary" onClick={openCreateDialog}>
                  Create your first ritual
                </Button>
              ) : undefined
            }
          />
        </section>
      ) : (
        <section aria-label="Ritual list" style={{ display: 'grid', gap: 'var(--space-3)' }}>
          {visibleRituals.map((ritual) => {
            const doneToday = completionSet.has(`${ritual.id}:${todayYmd}`);
            const scheduledToday = isRitualScheduledOnDay(ritual, todayYmd);

            return (
              <article
                key={ritual.id}
                className="auri-surface"
                style={{
                  padding: 'var(--space-4)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 'var(--space-4)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)', flex: '1 1 260px' }}>
                  {!ritual.archived ? (
                    <button
                      type="button"
                      className={cn('auri-btn', doneToday ? 'auri-btn-primary' : 'auri-btn-secondary')}
                      aria-pressed={doneToday}
                      aria-label={doneToday ? `Mark ${ritual.title} not done today` : `Complete ${ritual.title} today`}
                      onClick={() => {
                        void handleToggleToday(ritual);
                      }}
                      style={{ minWidth: '44px', padding: '0 var(--space-3)' }}
                    >
                      <CheckIcon size={18} />
                    </button>
                  ) : null}

                  <div style={{ display: 'grid', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                      <h2 className="auri-heading-md" style={{ fontSize: 'var(--text-lg)' }}>
                        {ritual.title}
                      </h2>
                      <span className="auri-badge">{TIME_LABELS[ritual.time_of_day]}</span>
                      {!scheduledToday && !ritual.archived ? (
                        <span className="auri-badge">Rest day</span>
                      ) : null}
                    </div>

                    {ritual.notes ? (
                      <p className="auri-text-muted" style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
                        {ritual.notes}
                      </p>
                    ) : null}

                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginTop: '4px' }}>
                      <div className="auri-cadence-dots" aria-label="Last 7 days cadence">
                        {recent7Days.map((ymd) => {
                          const isDone = completionSet.has(`${ritual.id}:${ymd}`);
                          const isScheduled = isRitualScheduledOnDay(ritual, ymd);
                          return (
                            <span
                              key={ymd}
                              title={`${ymd}: ${isDone ? 'Completed' : isScheduled ? 'Scheduled' : 'Rest day'}`}
                              className={cn(
                                'auri-cadence-dot',
                                isDone && 'auri-cadence-dot--done',
                                !isDone && isScheduled && 'auri-cadence-dot--scheduled',
                              )}
                            />
                          );
                        })}
                      </div>
                      <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                        {ritual.days_of_week.map((d) => WEEKDAY_LABELS[d]).join(', ')}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <button
                    type="button"
                    className="auri-icon-btn"
                    aria-label={`Edit ${ritual.title}`}
                    onClick={() => {
                      openEditDialog(ritual);
                    }}
                  >
                    <EditIcon size={16} />
                  </button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      void handleArchiveToggle(ritual);
                    }}
                  >
                    {ritual.archived ? 'Restore' : 'Archive'}
                  </Button>
                  <button
                    type="button"
                    className="auri-icon-btn"
                    aria-label={`Delete ${ritual.title}`}
                    onClick={() => {
                      void handleDelete(ritual);
                    }}
                  >
                    <DeleteIcon size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editingRitual ? 'Edit ritual' : 'New ritual'}
        description="Set a calm cadence that suits your week. Missing a day never resets you to zero."
      >
        <form
          onSubmit={(e) => {
            void form.handleSubmit(onSubmit)(e);
          }}
          style={{ display: 'grid', gap: 'var(--space-4)' }}
        >
          <TextInput
            label="Ritual name"
            placeholder="Morning tea by the window"
            error={form.formState.errors.title?.message}
            {...form.register('title')}
          />

          <TextArea
            label="Note (optional)"
            rows={2}
            placeholder="Steep for three minutes without checking messages."
            error={form.formState.errors.notes?.message}
            {...form.register('notes')}
          />

          <SelectInput
            label="Time of day"
            error={form.formState.errors.timeOfDay?.message}
            {...form.register('timeOfDay')}
          >
            {RITUAL_TIME_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </SelectInput>

          <SelectInput
            label="Cadence"
            value={watchedCadence}
            onChange={(e) => {
              handleCadenceChange(e.target.value as RitualRow['cadence']);
            }}
          >
            {RITUAL_CADENCE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </SelectInput>

          <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <span className="auri-field__label">Days of week</span>
            <div className="auri-chip-group">
              {WEEKDAY_LABELS.map((label, idx) => {
                const selected = watchedDays.includes(idx);
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={selected}
                    className={cn('auri-chip', selected && 'auri-chip--active')}
                    onClick={() => {
                      handleToggleDay(idx);
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            {form.formState.errors.daysOfWeek?.message ? (
              <p className="auri-field__error" role="alert">
                {form.formState.errors.daysOfWeek.message}
              </p>
            ) : null}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setDialogOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" loading={form.formState.isSubmitting}>
              {editingRitual ? 'Save changes' : 'Add ritual'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
