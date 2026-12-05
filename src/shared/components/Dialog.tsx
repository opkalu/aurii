import * as RadixDialog from '@radix-ui/react-dialog';
import type { ReactNode } from 'react';
import { CloseIcon } from '@/shared/icons';

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string | undefined;
  children: ReactNode;
}

/** Accessible modal dialog built on Radix Dialog (focus trap, Escape close, focus restore). */
export function Dialog({ open, onOpenChange, title, description, children }: DialogProps) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="auri-dialog-overlay" />
        <RadixDialog.Content className="auri-dialog-content">
          <div className="auri-dialog-header">
            <RadixDialog.Title className="auri-heading-md">{title}</RadixDialog.Title>
            <RadixDialog.Close asChild>
              <button type="button" className="auri-icon-btn" aria-label="Close dialog">
                <CloseIcon size={18} />
              </button>
            </RadixDialog.Close>
          </div>
          {description ? (
            <RadixDialog.Description className="auri-text-muted" style={{ margin: '4px 0 0', fontSize: 'var(--text-sm)' }}>
              {description}
            </RadixDialog.Description>
          ) : null}
          <div className="auri-dialog-body">{children}</div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
