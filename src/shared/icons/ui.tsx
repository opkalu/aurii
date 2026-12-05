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
