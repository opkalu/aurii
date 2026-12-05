import { DEFAULT_AVATARS } from './avatarPresets';

export interface AvatarProps {
  avatarId?: string | null | undefined;
  avatarUrl?: string | null | undefined;
  displayName?: string | null | undefined;
  size?: number | undefined;
}

/** Renders the user's uploaded avatar, chosen AURI preset SVG, or default sprout fallback. */
export function Avatar({
  avatarId,
  avatarUrl,
  displayName,
  size = 48,
}: AvatarProps) {
  const preset = DEFAULT_AVATARS.find((item) => item.id === avatarId) ?? DEFAULT_AVATARS[0];
  const src = avatarUrl || preset.path;
  const alt = displayName ? `${displayName} avatar` : preset.label;

  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      style={{
        width: `${String(size)}px`,
        height: `${String(size)}px`,
        borderRadius: 'var(--radius-round)',
        objectFit: 'cover',
        border: '1px solid var(--border-subtle)',
        backgroundColor: 'var(--surface-sunken)',
        flexShrink: 0,
      }}
    />
  );
}
