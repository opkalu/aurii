import { IconShell, type AuriNavIconProps } from './IconBase';

/** Home destination icon: gabled shelter with an open hearth doorway. */
export function HomeIcon({ active = false, ...props }: AuriNavIconProps) {
  return (
    <IconShell {...props}>
      {active ? (
        <>
          <path
            d="M3.5 10.5L12 3.5l8.5 7v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19.5v-9z"
            fill="currentColor"
          />
          <path
            d="M9.75 21v-6a2.25 2.25 0 0 1 4.5 0v6"
            stroke="var(--surface-raised)"
            fill="var(--surface-raised)"
          />
        </>
      ) : (
        <>
          <path d="M3.5 10.5L12 3.5l8.5 7v9a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5v-9z" />
          <path d="M9.75 21v-6a2.25 2.25 0 0 1 4.5 0v6" />
        </>
      )}
    </IconShell>
  );
}

/** Companion destination icon: Nyri's silhouette with twin leaf-tipped ears. */
export function CompanionIcon({ active = false, ...props }: AuriNavIconProps) {
  const path =
    'M6 14.5c0-2.6 1.4-4.7 3.3-5.7-.9-2.2-.7-4.5.4-5.5 1.1 1 2 2.7 2.3 4.3.7-.1 1.3-.1 2 0 .3-1.6 1.2-3.3 2.3-4.3 1.1 1 1.3 3.3.4 5.5 1.9 1 3.3 3.1 3.3 5.7 0 3.6-2.9 6-6.5 6h-1c-3.6 0-6.5-2.4-6.5-6z';
  return (
    <IconShell {...props}>
      {active ? (
        <>
          <path d={path} fill="currentColor" />
          <circle cx="10.2" cy="14" r="1" fill="var(--surface-raised)" stroke="none" />
          <circle cx="13.8" cy="14" r="1" fill="var(--surface-raised)" stroke="none" />
        </>
      ) : (
        <>
          <path d={path} />
          <circle cx="10.2" cy="14" r="0.85" fill="currentColor" stroke="none" />
          <circle cx="13.8" cy="14" r="0.85" fill="currentColor" stroke="none" />
        </>
      )}
    </IconShell>
  );
}

/** Everyday destination icon: sun rising above a calm morning sill. */
export function EverydayIcon({ active = false, ...props }: AuriNavIconProps) {
  return (
    <IconShell {...props}>
      {active ? (
        <>
          <path d="M6.5 15a5.5 5.5 0 0 1 11 0H6.5z" fill="currentColor" />
          <path d="M3 15.5h18" />
          <path d="M6 19h12" />
          <path d="M12 4v2.5M6.2 6.8l1.6 1.6M17.8 6.8l-1.6 1.6" />
        </>
      ) : (
        <>
          <path d="M6.5 15a5.5 5.5 0 0 1 11 0" />
          <path d="M3 15.5h18" />
          <path d="M6 19h12" />
          <path d="M12 4v2.5M6.2 6.8l1.6 1.6M17.8 6.8l-1.6 1.6" />
        </>
      )}
    </IconShell>
  );
}

/** Play destination icon: carved tabletop game piece on a pedestal. */
export function PlayIcon({ active = false, ...props }: AuriNavIconProps) {
  return (
    <IconShell {...props}>
      {active ? (
        <>
          <circle cx="12" cy="7" r="3" fill="currentColor" />
          <path
            d="M9.5 10.5h5l1.3 6.5H8.2l1.3-6.5z"
            fill="currentColor"
          />
          <path d="M6 20.5h12a1 1 0 0 0 0-2H6a1 1 0 0 0 0 2z" fill="currentColor" />
        </>
      ) : (
        <>
          <circle cx="12" cy="7" r="3" />
          <path d="M9.5 10.5h5l1.3 7H8.2l1.3-7z" />
          <path d="M6.5 20.5h11a1 1 0 0 0 0-2h-11a1 1 0 0 0 0 2z" />
        </>
      )}
    </IconShell>
  );
}

/** Profile destination icon: person silhouette framed cleanly. */
export function ProfileIcon({ active = false, ...props }: AuriNavIconProps) {
  return (
    <IconShell {...props}>
      {active ? (
        <>
          <circle cx="12" cy="8" r="3.6" fill="currentColor" />
          <path
            d="M5 19.5c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5v1H5v-1z"
            fill="currentColor"
          />
        </>
      ) : (
        <>
          <circle cx="12" cy="8" r="3.6" />
          <path d="M5 20c0-3.4 3.1-5.8 7-5.8s7 2.4 7 5.8" />
        </>
      )}
    </IconShell>
  );
}
