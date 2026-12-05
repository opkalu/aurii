import {
  HomeIcon,
  CompanionIcon,
  EverydayIcon,
  PlayIcon,
  ProfileIcon,
  RitualIcon,
  FocusIcon,
  JournalIcon,
  SleepIcon,
  PlannerIcon,
  StatisticsIcon,
  AddIcon,
  CheckIcon,
  CloseIcon,
  BackIcon,
  ChevronRightIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  MenuIcon,
  SettingsIcon,
  SoundOnIcon,
  SoundOffIcon,
  SparksIcon,
  SolIcon,
  InfoIcon,
  WarningIcon,
  LockIcon,
  EditIcon,
  DeleteIcon,
  SearchIcon,
  ShareIcon,
  CalendarIcon,
  ClockIcon,
  BellIcon,
  WifiOffIcon,
  CopyIcon,
  DownloadIcon,
  EyeIcon,
  EyeOffIcon,
} from '@/shared/icons';

const NAV_ICONS = [
  { name: 'HomeIcon', Component: HomeIcon },
  { name: 'CompanionIcon', Component: CompanionIcon },
  { name: 'EverydayIcon', Component: EverydayIcon },
  { name: 'PlayIcon', Component: PlayIcon },
  { name: 'ProfileIcon', Component: ProfileIcon },
];

const UI_ICONS = [
  { name: 'RitualIcon', Component: RitualIcon },
  { name: 'FocusIcon', Component: FocusIcon },
  { name: 'JournalIcon', Component: JournalIcon },
  { name: 'SleepIcon', Component: SleepIcon },
  { name: 'PlannerIcon', Component: PlannerIcon },
  { name: 'StatisticsIcon', Component: StatisticsIcon },
  { name: 'AddIcon', Component: AddIcon },
  { name: 'CheckIcon', Component: CheckIcon },
  { name: 'CloseIcon', Component: CloseIcon },
  { name: 'BackIcon', Component: BackIcon },
  { name: 'ChevronRightIcon', Component: ChevronRightIcon },
  { name: 'ArrowUpIcon', Component: ArrowUpIcon },
  { name: 'ArrowDownIcon', Component: ArrowDownIcon },
  { name: 'MenuIcon', Component: MenuIcon },
  { name: 'SettingsIcon', Component: SettingsIcon },
  { name: 'SoundOnIcon', Component: SoundOnIcon },
  { name: 'SoundOffIcon', Component: SoundOffIcon },
  { name: 'SparksIcon', Component: SparksIcon },
  { name: 'SolIcon', Component: SolIcon },
  { name: 'InfoIcon', Component: InfoIcon },
  { name: 'WarningIcon', Component: WarningIcon },
  { name: 'LockIcon', Component: LockIcon },
  { name: 'EditIcon', Component: EditIcon },
  { name: 'DeleteIcon', Component: DeleteIcon },
  { name: 'SearchIcon', Component: SearchIcon },
  { name: 'ShareIcon', Component: ShareIcon },
  { name: 'CalendarIcon', Component: CalendarIcon },
  { name: 'ClockIcon', Component: ClockIcon },
  { name: 'BellIcon', Component: BellIcon },
  { name: 'WifiOffIcon', Component: WifiOffIcon },
  { name: 'CopyIcon', Component: CopyIcon },
  { name: 'DownloadIcon', Component: DownloadIcon },
  { name: 'EyeIcon', Component: EyeIcon },
  { name: 'EyeOffIcon', Component: EyeOffIcon },
];

const SIZES = [16, 20, 24, 32] as const;

/** Development-only icon gallery checking optical balance and stroke consistency across sizes. */
export function DevIconsPage() {
  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <header>
        <h1 className="auri-heading-xl">AURI Icon Gallery</h1>
        <p className="auri-text-muted" style={{ margin: '4px 0 0' }}>
          24×24 grid, 2px padding, 1.75px stroke, round caps and joins. Inspected at 16, 20, 24, and 32px.
        </p>
      </header>

      <section className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-4)' }}>
        <h2 className="auri-heading-md">Navigation Icons (Outlined &amp; Filled Active)</h2>
        <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
          {NAV_ICONS.map(({ name, Component }) => (
            <div
              key={name}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 'var(--space-4)',
                paddingBottom: 'var(--space-3)',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <span style={{ fontWeight: 500, minWidth: '160px' }}>{name}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                {SIZES.map((s) => (
                  <span key={`out-${String(s)}`} title={`${String(s)}px outlined`}>
                    <Component size={s} active={false} />
                  </span>
                ))}
                <span style={{ color: 'var(--accent-primary)', display: 'inline-flex', gap: 'var(--space-4)' }}>
                  {SIZES.map((s) => (
                    <span key={`act-${String(s)}`} title={`${String(s)}px active`}>
                      <Component size={s} active />
                    </span>
                  ))}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-4)' }}>
        <h2 className="auri-heading-md">Everyday &amp; UI Icons ({UI_ICONS.length})</h2>
        <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
          {UI_ICONS.map(({ name, Component }) => (
            <div
              key={name}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 'var(--space-4)',
                paddingBottom: 'var(--space-3)',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <span style={{ fontWeight: 500, minWidth: '160px' }}>{name}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                {SIZES.map((s) => (
                  <span key={s} title={`${String(s)}px`}>
                    <Component size={s} />
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
