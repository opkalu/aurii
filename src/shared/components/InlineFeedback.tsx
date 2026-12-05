import type { ReactNode } from 'react';
import { CheckIcon, InfoIcon, WarningIcon } from '@/shared/icons';
import { cn } from '@/shared/lib/cn';

export type FeedbackTone = 'info' | 'success' | 'danger';

export interface InlineFeedbackProps {
  tone?: FeedbackTone | undefined;
  children: ReactNode;
  className?: string | undefined;
}

/** Quiet inline feedback banner using AURI voice and color-independent iconography. */
export function InlineFeedback({ tone = 'info', children, className }: InlineFeedbackProps) {
  const Icon = tone === 'success' ? CheckIcon : tone === 'danger' ? WarningIcon : InfoIcon;
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('auri-feedback', `auri-feedback--${tone}`, className)}
    >
      <Icon size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
      <div>{children}</div>
    </div>
  );
}
