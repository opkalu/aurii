import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { useAuth } from '@/features/auth';
import { Button, Dialog, InlineFeedback, TextInput } from '@/shared/components';
import { DeleteIcon, DownloadIcon, LockIcon } from '@/shared/icons';
import { passwordChangeSchema } from '@/shared/validation/identity';
import { deleteAccountServerSide, exportPersonalData } from './queries';

type PasswordFormValues = z.infer<typeof passwordChangeSchema>;

export function ProfileAccountSection({ email }: { email: string | undefined }) {
  const { updatePassword, signOut } = useAuth();
  const navigate = useNavigate();
  const [accountMessage, setAccountMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const [exporting, setExporting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const handlePasswordChange = async (values: PasswordFormValues) => {
    setAccountMessage(null);
    const res = await updatePassword(values.newPassword);
    if (res.error) {
      setAccountMessage({ tone: 'danger', text: res.error });
      return;
    }
    passwordForm.reset();
    setAccountMessage({ tone: 'success', text: 'Password updated.' });
  };

  const handleExport = async () => {
    setAccountMessage(null);
    setExporting(true);
    try {
      const data = await exportPersonalData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `auri-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setAccountMessage({ tone: 'success', text: 'Your personal data export has been downloaded.' });
    } catch (err) {
      setAccountMessage({ tone: 'danger', text: err instanceof Error ? err.message : 'Could not export data.' });
    } finally {
      setExporting(false);
    }
  };

  const handleSignOut = async (scope: 'local' | 'global') => {
    setAccountMessage(null);
    const res = await signOut(scope);
    if (res.error) {
      setAccountMessage({ tone: 'danger', text: res.error });
      return;
    }
    void navigate('/auth/sign-in', { replace: true });
  };

  const handleDeleteAccount = async () => {
    if (confirmText.trim() !== 'DELETE') return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteAccountServerSide();
      await signOut('local');
      setDeleteOpen(false);
      void navigate('/auth/sign-in', { replace: true });
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Could not delete account.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-6)' }}>
      <div>
        <h2 className="auri-heading-md">Account &amp; Data</h2>
        {email ? (
          <p className="auri-text-muted" style={{ margin: '4px 0 0', fontSize: 'var(--text-sm)' }}>
            Signed in as <strong>{email}</strong>
          </p>
        ) : null}
      </div>

      {accountMessage ? <InlineFeedback tone={accountMessage.tone}>{accountMessage.text}</InlineFeedback> : null}

      <form
        onSubmit={(e) => {
          void passwordForm.handleSubmit(handlePasswordChange)(e);
        }}
        noValidate
        style={{ display: 'grid', gap: 'var(--space-3)' }}
      >
        <h3 className="auri-heading-md" style={{ fontSize: 'var(--text-lg)' }}>
          Change password
        </h3>
        <TextInput
          label="New password"
          type="password"
          autoComplete="new-password"
          error={passwordForm.formState.errors.newPassword?.message}
          {...passwordForm.register('newPassword')}
        />
        <TextInput
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={passwordForm.formState.errors.confirmPassword?.message}
          {...passwordForm.register('confirmPassword')}
        />
        <div>
          <Button type="submit" variant="secondary" loading={passwordForm.formState.isSubmitting}>
            <LockIcon size={16} />
            <span>{passwordForm.formState.isSubmitting ? 'Updating…' : 'Update password'}</span>
          </Button>
        </div>
      </form>

      <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--space-4)', display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
        <Button
          variant="secondary"
          loading={exporting}
          onClick={() => {
            void handleExport();
          }}
        >
          <DownloadIcon size={16} />
          <span>{exporting ? 'Preparing export…' : 'Download my data (JSON)'}</span>
        </Button>

        <Button
          variant="secondary"
          onClick={() => {
            void handleSignOut('local');
          }}
        >
          Sign out
        </Button>

        <Button
          variant="secondary"
          onClick={() => {
            void handleSignOut('global');
          }}
        >
          Sign out of all devices
        </Button>

        <Button
          variant="danger"
          onClick={() => {
            setConfirmText('');
            setDeleteError(null);
            setDeleteOpen(true);
          }}
        >
          <DeleteIcon size={16} />
          <span>Delete account</span>
        </Button>
      </div>

      <Dialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete your AURI account"
        description="This permanently removes your profile, settings, and all private entries from AURI. This cannot be undone."
      >
        {deleteError ? <InlineFeedback tone="danger">{deleteError}</InlineFeedback> : null}
        <TextInput
          label="Type DELETE to confirm"
          value={confirmText}
          onChange={(e) => {
            setConfirmText(e.target.value);
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
          <Button
            variant="secondary"
            onClick={() => {
              setDeleteOpen(false);
            }}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            disabled={confirmText.trim() !== 'DELETE'}
            loading={deleting}
            onClick={() => {
              void handleDeleteAccount();
            }}
          >
            {deleting ? 'Deleting…' : 'Permanently delete'}
          </Button>
        </div>
      </Dialog>
    </section>
  );
}
