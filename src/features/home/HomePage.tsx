import { useState } from 'react';
import { Link } from 'react-router';
import {
  useEverydayTodaySummary,
  useToggleRitualCompletionMutation,
  useToggleTaskCompletionMutation,
} from '@/features/everyday';
import {
  useProfileQuery,
  useUpdateHomeLayoutMutation,
  useUserSettingsQuery,
} from '@/features/profile';
import {
  Button,
  Dialog,
  EmptyState,
  InlineFeedback,
  Skeleton,
} from '@/shared/components';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  FocusIcon,
  PlayIcon,
  SettingsIcon,
} from '@/shared/icons';
import { cn } from '@/shared/lib/cn';
import {
  DEFAULT_HOME_LAYOUT,
  type HomeLayoutConfig,
  type HomeSectionId,
} from '@/shared/validation/identity';

const SECTION_LABELS: Record<HomeSectionId, string> = {
  rituals: 'Rituals',
  tasks: 'Tasks',
  focus: 'Focus',
  memories: 'Memories',
  games: 'Game suggestion',
};

function moveSection(
  order: HomeSectionId[],
  index: number,
  direction: -1 | 1,
): HomeSectionId[] {
  const nextIndex = index + direction;
  if (nextIndex < 0 || nextIndex >= order.length) return order;
  const copy = [...order];
  const current = copy[index];
  const target = copy[nextIndex];
  if (!current || !target) return order;
  copy[index] = target;
  copy[nextIndex] = current;
  return copy;
}

export function HomePage() {
  const profileQuery = useProfileQuery();
  const settingsQuery = useUserSettingsQuery();
  const updateHomeLayout = useUpdateHomeLayoutMutation();
  const everydaySummary = useEverydayTodaySummary();
  const toggleRitual = useToggleRitualCompletionMutation();
  const toggleTask = useToggleTaskCompletionMutation();
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [layoutError, setLayoutError] = useState<string | null>(null);

  const layout: HomeLayoutConfig = settingsQuery.data?.home_layout ?? DEFAULT_HOME_LAYOUT;
  const hiddenSet = new Set(layout.hidden);

  const ritualCount = everydaySummary.scheduledTodayRituals.length;
  const focusMinutes = everydaySummary.todayFocusMinutes;

  const isLoading = profileQuery.isLoading || settingsQuery.isLoading;
  const queryError = profileQuery.error ?? settingsQuery.error;

  const greetingName = profileQuery.data?.display_name || profileQuery.data?.username || '';

  const persistLayout = async (next: HomeLayoutConfig) => {
    setLayoutError(null);
    try {
      await updateHomeLayout.mutateAsync(next);
    } catch (err) {
      setLayoutError(err instanceof Error ? err.message : 'Could not save layout.');
    }
  };

  const handleToggleHidden = (id: HomeSectionId) => {
    const nextHidden = hiddenSet.has(id)
      ? layout.hidden.filter((item) => item !== id)
      : [...layout.hidden, id];
    void persistLayout({ ...layout, hidden: nextHidden });
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const nextOrder = moveSection(layout.order, index, direction);
    if (nextOrder === layout.order) return;
    void persistLayout({ ...layout, order: nextOrder });
  };

  const renderSection = (id: HomeSectionId) => {
    if (hiddenSet.has(id)) return null;

    if (id === 'rituals') {
      const rituals = everydaySummary.scheduledTodayRituals;
      return (
        <section key="rituals" className="auri-surface" style={{ padding: 'var(--space-6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
            <h2 className="auri-heading-md">Rituals</h2>
            <Link to="/everyday/rituals" className="auri-text-muted" style={{ fontSize: 'var(--text-sm)' }}>
              View all
            </Link>
          </div>
          {rituals.length === 0 ? (
            <EmptyState
              imageSrc="/assets/empty/empty-rituals.svg"
              imageAlt="An empty ceramic bowl beside a fresh sage leaf sprig"
              title="No rituals yet"
              description="Add a daily habit or gentle cadence when you are ready."
              action={
                <Link to="/everyday/rituals" className="auri-btn auri-btn-secondary">
                  Add your first ritual
                </Link>
              }
            />
          ) : (
            <div className="auri-row-list">
              {rituals.slice(0, 5).map((ritual) => {
                const done = everydaySummary.todayCompletedRitualIds.has(ritual.id);
                return (
                  <div key={ritual.id} className="auri-row-item">
                    <span style={{ fontWeight: 500, opacity: done ? 0.72 : 1 }}>{ritual.title}</span>
                    <button
                      type="button"
                      className={cn('auri-btn', done ? 'auri-btn-primary' : 'auri-btn-secondary')}
                      aria-pressed={done}
                      aria-label={done ? `Mark ${ritual.title} not done` : `Complete ${ritual.title}`}
                      onClick={() => {
                        void toggleRitual.mutateAsync({
                          ritualId: ritual.id,
                          completedOn: everydaySummary.todayYmd,
                          currentlyCompleted: done,
                        });
                      }}
                      style={{ minHeight: '36px', padding: '0 var(--space-3)' }}
                    >
                      <CheckIcon size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      );
    }

    if (id === 'tasks') {
      const tasks = everydaySummary.todayTasks;
      return (
        <section key="tasks" className="auri-surface" style={{ padding: 'var(--space-6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
            <h2 className="auri-heading-md">Tasks</h2>
            <Link to="/everyday/planner" className="auri-text-muted" style={{ fontSize: 'var(--text-sm)' }}>
              Planner
            </Link>
          </div>
          {tasks.length === 0 ? (
            <EmptyState
              imageSrc="/assets/empty/empty-tasks.svg"
              imageAlt="A clean planning sheet waiting for today's tasks"
              title="Nothing planned for today"
              description="Your day starts clear. Add tasks inside Planner whenever needed."
              action={
                <Link to="/everyday/planner" className="auri-btn auri-btn-secondary">
                  Open planner
                </Link>
              }
            />
          ) : (
            <div className="auri-row-list">
              {tasks.slice(0, 5).map((task) => (
                <div key={task.id} className="auri-row-item">
                  <span
                    style={{
                      fontWeight: 500,
                      textDecoration: task.completed ? 'line-through' : 'none',
                      opacity: task.completed ? 0.72 : 1,
                    }}
                  >
                    {task.title}
                  </span>
                  <button
                    type="button"
                    className={cn('auri-btn', task.completed ? 'auri-btn-primary' : 'auri-btn-secondary')}
                    aria-pressed={task.completed}
                    aria-label={task.completed ? `Reopen ${task.title}` : `Complete ${task.title}`}
                    onClick={() => {
                      void toggleTask.mutateAsync(task);
                    }}
                    style={{ minHeight: '36px', padding: '0 var(--space-3)' }}
                  >
                    <CheckIcon size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      );
    }

    if (id === 'focus') {
      return (
        <section
          key="focus"
          className="auri-surface"
          style={{
            padding: 'var(--space-6)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--space-4)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <FocusIcon size={22} />
            <div>
              <h2 className="auri-heading-md">Focus session</h2>
              <p className="auri-text-muted auri-tabular" style={{ margin: '2px 0 0', fontSize: 'var(--text-sm)' }}>
                {focusMinutes > 0
                  ? `${String(focusMinutes)} minutes logged today. Ready for another quiet block?`
                  : 'Start a quiet 25-minute timer with optional ambient sound.'}
              </p>
            </div>
          </div>
          <Link to="/everyday/focus" className="auri-btn auri-btn-primary">
            Start focus
          </Link>
        </section>
      );
    }

    if (id === 'memories') {
      // Section 7: Recent memories or achievements shown only if they exist (Phase 4)
      return null;
    }

    return (
      <section
        key="games"
        className="auri-surface"
        style={{
          padding: 'var(--space-6)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-4)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <PlayIcon size={22} />
          <div>
            <span className="auri-pillar-tag auri-pillar-tag--play">Play</span>
            <h2 className="auri-heading-md" style={{ marginTop: '4px' }}>
              Quiet game shelf
            </h2>
            <p className="auri-text-muted" style={{ margin: '2px 0 0', fontSize: 'var(--text-sm)' }}>
              Chess, multiplayer cards, and short field minigames open in Phase 6.
            </p>
          </div>
        </div>
        <Link to="/play" className="auri-btn auri-btn-secondary">
          Visit Play
        </Link>
      </section>
    );
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 'var(--space-3)',
        }}
      >
        <div>
          <h1 className="auri-heading-xl">
            {greetingName ? `Today, ${greetingName}` : 'Today'}
          </h1>
          <p className="auri-text-muted auri-tabular" style={{ margin: '4px 0 0' }}>
            {ritualCount} rituals scheduled · {focusMinutes} minutes of focus
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            setLayoutError(null);
            setCustomizeOpen(true);
          }}
        >
          <SettingsIcon size={16} />
          <span>Customize Home</span>
        </Button>
      </header>

      {layoutError ? <InlineFeedback tone="danger">{layoutError}</InlineFeedback> : null}

      {queryError ? (
        <InlineFeedback tone="danger">
          <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <span>Could not load your Home preferences. Your saved data is safe.</span>
            <div>
              <Button
                variant="secondary"
                onClick={() => {
                  void profileQuery.refetch();
                  void settingsQuery.refetch();
                }}
              >
                Retry
              </Button>
            </div>
          </div>
        </InlineFeedback>
      ) : null}

      {isLoading ? (
        <div className="auri-home-grid" aria-busy="true" aria-label="Loading Home">
          <Skeleton height="320px" radius="lg" />
          <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
            <Skeleton height="160px" radius="lg" />
            <Skeleton height="140px" radius="lg" />
          </div>
        </div>
      ) : (
        <div className="auri-home-grid">
          {/* Left editorial column: Nyri companion scene */}
          <section className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-4)' }}>
            <span className="auri-pillar-tag auri-pillar-tag--companion" style={{ justifySelf: 'start' }}>
              Companion · Nyri
            </span>
            <div
              style={{
                display: 'grid',
                placeItems: 'center',
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--surface-base)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <img
                src="/assets/companion/nyri-resting.svg"
                alt="Nyri resting calmly in neutral pose"
                width={200}
                height={200}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
              <div>
                <h2 className="auri-heading-md">Nyri is settled in</h2>
                <p className="auri-text-muted" style={{ margin: '4px 0 0', fontSize: 'var(--text-sm)' }}>
                  Your sanctuary clearing opens interactively in Phase 4.
                </p>
              </div>
              <Link to="/companion" className="auri-btn auri-btn-primary">
                Visit Nyri
              </Link>
            </div>
          </section>

          {/* Right column: ordered, user-customizable Today sections */}
          <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
            {layout.order.map((id) => renderSection(id))}
          </div>
        </div>
      )}

      <Dialog
        open={customizeOpen}
        onOpenChange={setCustomizeOpen}
        title="Customize Home"
        description="Reorder or hide sections on your Home page. Changes save automatically."
      >
        <div className="auri-row-list">
          {layout.order.map((id, index) => {
            const isHidden = hiddenSet.has(id);
            return (
              <div key={id} className="auri-row-item">
                <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--text-sm)', fontWeight: 500 }}>
                  <input
                    type="checkbox"
                    checked={!isHidden}
                    onChange={() => {
                      handleToggleHidden(id);
                    }}
                  />
                  <span>{SECTION_LABELS[id]}</span>
                </label>

                <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
                  <button
                    type="button"
                    className="auri-icon-btn"
                    aria-label={`Move ${SECTION_LABELS[id]} up`}
                    disabled={index === 0}
                    onClick={() => {
                      handleMove(index, -1);
                    }}
                  >
                    <ArrowUpIcon size={16} />
                  </button>
                  <button
                    type="button"
                    className="auri-icon-btn"
                    aria-label={`Move ${SECTION_LABELS[id]} down`}
                    disabled={index === layout.order.length - 1}
                    onClick={() => {
                      handleMove(index, 1);
                    }}
                  >
                    <ArrowDownIcon size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="primary"
            onClick={() => {
              setCustomizeOpen(false);
            }}
          >
            Done
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
