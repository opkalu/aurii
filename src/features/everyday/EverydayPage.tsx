import {
  RitualIcon,
  FocusIcon,
  JournalIcon,
  SleepIcon,
  PlannerIcon,
  StatisticsIcon,
} from '@/shared/icons';
import { Link } from 'react-router';

const EVERYDAY_TOOLS = [
  { to: '/everyday/rituals', name: 'Rituals', desc: 'Gentle habit cadence without streak guilt.', icon: RitualIcon },
  { to: '/everyday/focus', name: 'Focus', desc: 'Timestamp-accurate timer with procedural soundscapes.', icon: FocusIcon },
  { to: '/everyday/journal', name: 'Journal', desc: 'Private, narrow-measure writing with offline drafts.', icon: JournalIcon },
  { to: '/everyday/sleep', name: 'Sleep', desc: 'Overnight sleep log and honest consistency trends.', icon: SleepIcon },
  { to: '/everyday/planner', name: 'Planner', desc: 'Dated tasks and calm recurring schedules.', icon: PlannerIcon },
  { to: '/everyday/statistics', name: 'Statistics', desc: 'Neutral summaries drawn from real records.', icon: StatisticsIcon },
];

export function EverydayPage({ activeTool }: { activeTool?: string }) {
  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <header style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <span className="auri-pillar-tag auri-pillar-tag--everyday" style={{ justifySelf: 'start' }}>
          Everyday
        </span>
        <h1 className="auri-heading-xl">{activeTool ?? 'Everyday'}</h1>
        <p className="auri-text-muted" style={{ margin: 0 }}>
          Personal tools built to stand on their own. Full module functionality unlocks in Phase 3.
        </p>
      </header>

      <div className="auri-hero-frame">
        <picture>
          <source
            type="image/avif"
            srcSet="/assets/everyday/overview/hero-640.avif 640w, /assets/everyday/overview/hero-1280.avif 1280w"
            sizes="(max-width: 1023px) 100vw, 80vw"
          />
          <source
            type="image/webp"
            srcSet="/assets/everyday/overview/hero-640.webp 640w, /assets/everyday/overview/hero-1280.webp 1280w"
            sizes="(max-width: 1023px) 100vw, 80vw"
          />
          <img
            src="/assets/everyday/overview/hero-1280.webp"
            alt="A wooden windowsill at morning with a stoneware tea mug, potted herb plant, brass desk clock, and open linen notebook"
            width={1280}
            height={720}
          />
        </picture>
      </div>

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
                gap: 'var(--space-4)',
                padding: 'var(--space-4)',
              }}
            >
              <Icon size={22} />
              <div>
                <div style={{ fontWeight: 600 }}>{tool.name}</div>
                <div className="auri-text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                  {tool.desc}
                </div>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
