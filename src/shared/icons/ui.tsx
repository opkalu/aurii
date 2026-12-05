import { IconShell, type AuriIconProps } from './IconBase';

export function AddIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M12 5v14M5 12h14" />
    </IconShell>
  );
}

export function CheckIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M5 12.5l4.5 4.5L19 7" />
    </IconShell>
  );
}

export function CloseIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </IconShell>
  );
}

export function BackIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M15 5l-7 7 7 7" />
    </IconShell>
  );
}

export function ChevronRightIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M9 5l7 7-7 7" />
    </IconShell>
  );
}

export function ArrowUpIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </IconShell>
  );
}

export function ArrowDownIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </IconShell>
  );
}

export function MenuIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M4 7h16M4 12h16M4 17h11" />
    </IconShell>
  );
}

export function SettingsIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M18 6l-1.4 1.4M7.4 16.6L6 18" />
    </IconShell>
  );
}

export function SoundOnIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M4 10v4h3.5l4.5 4V6L7.5 10H4z" />
      <path d="M15.5 8.8a4.5 4.5 0 0 1 0 6.4" />
      <path d="M18 6.5a8 8 0 0 1 0 11" />
    </IconShell>
  );
}

export function SoundOffIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M4 10v4h3.5l4.5 4V6L7.5 10H4z" />
      <path d="M16 9.5l4 5M20 9.5l-4 5" />
    </IconShell>
  );
}

/** Sparks currency icon: warm four-point lantern spark. */
export function SparksIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M12 3l2.1 6.9L21 12l-6.9 2.1L12 21l-2.1-6.9L3 12l6.9-2.1L12 3z" />
    </IconShell>
  );
}

/** Sol currency icon: ringed sun emblem. */
export function SolIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
    </IconShell>
  );
}

export function InfoIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11.2v5" />
      <circle cx="12" cy="8.2" r="0.8" fill="currentColor" stroke="none" />
    </IconShell>
  );
}

export function WarningIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M12 4L3.5 19h17L12 4z" />
      <path d="M12 10v4.2" />
      <circle cx="12" cy="16.8" r="0.8" fill="currentColor" stroke="none" />
    </IconShell>
  );
}

export function LockIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </IconShell>
  );
}

export function EditIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M4 20h4.2L19 9.2a1.8 1.8 0 0 0 0-2.6L17.4 5a1.8 1.8 0 0 0-2.6 0L4 15.8V20z" />
      <path d="M13 6.8l4.2 4.2" />
    </IconShell>
  );
}

export function DeleteIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M4.5 7h15" />
      <path d="M9.5 7V4.5h5V7" />
      <path d="M7 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h5a1.5 1.5 0 0 0 1.5-1.5L17 7" />
    </IconShell>
  );
}

export function SearchIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.4 15.4L20 20" />
    </IconShell>
  );
}

export function ShareIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <circle cx="18" cy="5.5" r="2.2" />
      <circle cx="6" cy="12" r="2.2" />
      <circle cx="18" cy="18.5" r="2.2" />
      <path d="M8 10.9l8-4.3M8 13.1l8 4.3" />
    </IconShell>
  );
}

export function CalendarIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 9.5h17M8 3.2v3.3M16 3.2v3.3" />
    </IconShell>
  );
}

export function ClockIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3.2 2" />
    </IconShell>
  );
}

export function BellIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M6.5 16.5h11l-1.3-2.5V10a4.2 4.2 0 0 0-8.4 0v4l-1.3 2.5z" />
      <path d="M10.2 19a1.9 1.9 0 0 0 3.6 0" />
    </IconShell>
  );
}

export function WifiOffIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M4 4l16 16" />
      <path d="M8.5 16.5a5 5 0 0 1 7 0" />
      <path d="M4 10.2a11.5 11.5 0 0 1 5.2-2.4M14.8 7.8a11.5 11.5 0 0 1 5.2 2.4" />
      <circle cx="12" cy="19.2" r="0.8" fill="currentColor" stroke="none" />
    </IconShell>
  );
}

export function CopyIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" />
    </IconShell>
  );
}

export function DownloadIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M12 4v11M7.5 11.5L12 16l4.5-4.5" />
      <path d="M5 19.5h14" />
    </IconShell>
  );
}

export function EyeIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
      <circle cx="12" cy="12" r="2.5" />
    </IconShell>
  );
}

export function EyeOffIcon(props: AuriIconProps) {
  return (
    <IconShell {...props}>
      <path d="M3 3l18 18" />
      <path d="M10.5 6.2A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-3.1 3.9M6.2 8.1A16 16 0 0 0 2.5 12s3.5 6 9.5 6c1.5 0 2.9-.3 4.1-.9" />
    </IconShell>
  );
}
