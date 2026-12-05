import { Link } from 'react-router';
import {
  ChevronRightIcon,
  FocusIcon,
  JournalIcon,
  PlannerIcon,
  RitualIcon,
  SleepIcon,
  StatisticsIcon,
} from '@/shared/icons';
import { EverydayHeader } from './components/EverydayChrome';
import { useEverydayTodaySummary } from './queries';

const EVERYDAY_TOOLS = [
  { to: '/everyday/rituals', name: 'Rituals', desc: 'Gentle habit cadence without streak guilt.', icon: RitualIcon },
  { to: '/everyday/focus', name: 'Focus', desc: 'Timestamp-accurate timer with procedural soundscapes.', icon: FocusIcon },
  { to: '/everyday/journal', name: 'Journal', desc: 'Private, narrow-measure writing with offline drafts.', icon: JournalIcon },
  { to: '/everyday/sleep', name: 'Sleep', desc: 'Overnight sleep log and honest consistency trends.', icon: SleepIcon },
  { to: '/everyday/planner', name: 'Planner', desc: 'Dated tasks and calm recurring schedules.', icon: PlannerIcon },
  { to: '/everyday/statistics', name: 'Statistics', desc: 'Neutral summaries drawn from real records.', icon: StatisticsIcon },
];

export function EverydayPage() {
  const summary = useEverydayTodaySummary();
  const completedRitualsCount = summary.scheduledTodayRituals.filter((r) =>
    summary.todayCompletedRitualIds.has(r.id),
  ).length;
  const openTasksCount = summary.todayTasks.filter((t) => !t.completed).length;

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <EverydayHeader
        subtool="overview"
        title="Everyday"
        subtitle="Personal tools built to stand on their own, grounded in your local day."
        heroAlt="A wooden windowsill at morning with a stoneware tea mug, potted herb plant, brass desk clock, and open linen notebook"
      />

      <section aria-label="Today's snapshot" className="auri-stat-grid">
        <Link to="/everyday/rituals" className="auri-stat-card">
          <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
            Rituals today
          </span>
          <strong className="auri-heading-lg auri-tabular">
            {completedRitualsCount} / {summary.scheduledTodayRituals.length}
          </strong>
        </Link>
        <Link to="/everyday/focus" className="auri-stat-card">
          <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
            Focus minutes today
          </span>
          <strong className="auri-heading-lg auri-tabular">{summary.todayFocusMinutes}m</strong>
        </Link>
        <Link to="/everyday/planner" className="auri-stat-card">
          <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
            Open tasks for today
          </span>
          <strong className="auri-heading-lg auri-tabular">{openTasksCount}</strong>
        </Link>
      </section>

      <section aria-label="Everyday tools" style={{ display: 'grid', gap: 'var(--space-2)' }}>
        {EVERYDAY_TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.to}
              to={tool.to}
              className="auri-surface"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 'var(--space-4)',
                padding: 'var(--space-4)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <Icon size={22} />
                <div>
                  <div style={{ fontWeight: 600 }}>{tool.name}</div>
                  <div className="auri-text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                    {tool.desc}
                  </div>
                </div>
              </div>
              <ChevronRightIcon size={18} />
            </Link>
          );
        })}
      </section>
    </div>
  );
}
