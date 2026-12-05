import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant | undefined;
  loading?: boolean | undefined;
  children: ReactNode;
}

/** Accessible action button with 44px minimum target and built-in loading/double-submit protection. */
export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={Boolean(disabled) || loading}
      aria-busy={loading || undefined}
      className={cn(
        'auri-btn',
        variant === 'primary' && 'auri-btn-primary',
        variant === 'secondary' && 'auri-btn-secondary',
        variant === 'ghost' && 'auri-btn-ghost',
        variant === 'danger' && 'auri-btn-danger',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
