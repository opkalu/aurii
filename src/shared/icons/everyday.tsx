import { IconShell, type AuriIconProps } from './IconBase';

/** Rituals icon: a botanical leaf sprig inside a steady rhythm arc. */
export function RitualIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M5 19c2-7 7-12 14-14-1.5 7-6 12-14 14z" />
      <path d="M5 19l8.5-8.5" />
    </IconShell>
  );
}

/** Focus timer icon: calm timepiece face with minute hand. */
export function FocusIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <circle cx="12" cy="13" r="7.5" />
      <path d="M12 9v4l2.8 2" />
      <path d="M9.5 3.2h5" />
      <path d="M12 3.2v2.3" />
    </IconShell>
  );
}

/** Journal icon: linen-bound notebook with spine stitch and bookmark. */
export function JournalIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <rect x="5" y="3.5" width="14" height="17" rx="2" />
      <path d="M8.5 3.5v17" />
      <path d="M12 8.5h4" />
      <path d="M12 12h4" />
    </IconShell>
  );
}

/** Sleep icon: quiet crescent moon above a horizon line. */
export function SleepIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M15.8 14.5A6.2 6.2 0 0 1 9.5 4.2a6.8 6.8 0 1 0 9.6 9.6 6.2 6.2 0 0 1-3.3.7z" />
      <path d="M4 20h16" />
    </IconShell>
  );
}

/** Planner icon: desk calendar sheet with top ring bindings. */
export function PlannerIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 9.5h17" />
      <path d="M8 3.2v3.3M16 3.2v3.3" />
      <path d="M8 13.5h3M13 13.5h3M8 17h5" />
    </IconShell>
  );
}

/** Statistics icon: measured naturalist chart bars along a baseline. */
export function StatisticsIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M3.5 19.5h17" />
      <path d="M7 19.5v-5.5" />
      <path d="M12 19.5V8.5" />
      <path d="M17 19.5v-8" />
      <circle cx="7" cy="11.5" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="12" cy="6" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="17" cy="9" r="0.8" fill="currentColor" stroke="none" />
    </IconShell>
  );
}
