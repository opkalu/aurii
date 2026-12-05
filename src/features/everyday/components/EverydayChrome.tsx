import { NavLink } from 'react-router';
import {
  EverydayIcon,
  FocusIcon,
  JournalIcon,
  PlannerIcon,
  RitualIcon,
  SleepIcon,
  StatisticsIcon,
} from '@/shared/icons';

export type EverydaySubtoolKey =
  | 'overview'
  | 'rituals'
  | 'focus'
  | 'journal'
  | 'sleep'
  | 'planner'
  | 'statistics';

const SUBNAV_ITEMS: Array<{
  key: EverydaySubtoolKey;
  to: string;
  label: string;
  icon: typeof EverydayIcon;
  end?: boolean;
}> = [
  { key: 'overview', to: '/everyday', label: 'Overview', icon: EverydayIcon, end: true },
  { key: 'rituals', to: '/everyday/rituals', label: 'Rituals', icon: RitualIcon },
  { key: 'focus', to: '/everyday/focus', label: 'Focus', icon: FocusIcon },
  { key: 'journal', to: '/everyday/journal', label: 'Journal', icon: JournalIcon },
  { key: 'sleep', to: '/everyday/sleep', label: 'Sleep', icon: SleepIcon },
  { key: 'planner', to: '/everyday/planner', label: 'Planner', icon: PlannerIcon },
  { key: 'statistics', to: '/everyday/statistics', label: 'Statistics', icon: StatisticsIcon },
];

export interface EverydayHeaderProps {
  subtool: EverydaySubtoolKey;
  title: string;
  subtitle: string;
  heroAlt: string;
}

/** Shared Everyday page header with subtool navigation and responsive AVIF/WebP scene banner. */
export function EverydayHeader({ subtool, title, subtitle, heroAlt }: EverydayHeaderProps) {
  const base = `/assets/everyday/${subtool}`;

  return (
    <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
      <nav aria-label="Everyday tools" className="auri-subnav">
        {SUBNAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.key}
              to={item.to}
              end={Boolean(item.end)}
              className="auri-subnav__pill"
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <header style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <span className="auri-pillar-tag auri-pillar-tag--everyday" style={{ justifySelf: 'start' }}>
          Everyday
        </span>
        <h1 className="auri-heading-xl">{title}</h1>
        <p className="auri-text-muted" style={{ margin: 0 }}>
          {subtitle}
        </p>
      </header>

      <div className="auri-hero-frame">
        <picture>
          <source
            type="image/avif"
            srcSet={`${base}/hero-640.avif 640w, ${base}/hero-1280.avif 1280w`}
            sizes="(max-width: 1023px) 100vw, 80vw"
          />
          <source
            type="image/webp"
            srcSet={`${base}/hero-640.webp 640w, ${base}/hero-1280.webp 1280w`}
            sizes="(max-width: 1023px) 100vw, 80vw"
          />
          <img src={`${base}/hero-1280.webp`} alt={heroAlt} width={1280} height={720} />
        </picture>
      </div>
    </div>
  );
}
