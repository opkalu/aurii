import type { CSSProperties } from 'react';
import { cn } from '@/shared/lib/cn';

export interface SkeletonProps {
  width?: string | undefined;
  height?: string | undefined;
  radius?: 'sm' | 'md' | 'lg' | 'round' | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

/** Content-shaped loading placeholder replacing spinners on page-level loads. */
export function Skeleton({
  width = '100%',
  height = '16px',
  radius = 'md',
  className,
  style,
}: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={cn('auri-skeleton', className)}
      style={{
        width,
        height,
        borderRadius: `var(--radius-${radius})`,
        ...style,
      }}
    />
  );
}
