import type { ReactNode } from 'react';

export interface EmptyStateProps {
  imageSrc: string;
  imageAlt: string;
  title: string;
  description: string;
  action?: ReactNode | undefined;
}

/** Honest empty state with original spot artwork and one clear action. */
export function EmptyState({
  imageSrc,
  imageAlt,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="auri-empty-state">
      <img src={imageSrc} alt={imageAlt} width={144} height={96} loading="lazy" />
      <h3 className="auri-heading-md" style={{ fontSize: 'var(--text-lg)' }}>
        {title}
      </h3>
      <p className="auri-text-muted" style={{ margin: 0, fontSize: 'var(--text-sm)', maxWidth: '34ch' }}>
        {description}
      </p>
      {action ? <div style={{ marginTop: 'var(--space-2)' }}>{action}</div> : null}
    </div>
  );
}
