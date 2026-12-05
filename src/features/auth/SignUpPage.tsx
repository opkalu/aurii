import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { Button, InlineFeedback, TextInput } from '@/shared/components';
import { signUpSchema } from '@/shared/validation/identity';
import { useAuth } from './authContextDef';

type SignUpValues = z.infer<typeof signUpSchema>;

export function SignUpPage() {
  const { user, configured, signUpWithPassword } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  const form = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: '', password: '', displayName: '' },
  });

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (values: SignUpValues) => {
    setServerError(null);
    const result = await signUpWithPassword(
      values.email,
      values.password,
      values.displayName,
    );
    if (result.error) {
      setServerError(result.error);
      return;
    }
    if (result.needsEmailConfirmation) {
      setConfirmationEmail(values.email);
    }
  };

  return (
    <div className="auri-auth-shell">
      <main className="auri-surface auri-auth-card">
        <header style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <img
            src="/assets/shared/auri-wordmark.svg"
            alt="AURI"
            width={132}
            height={34}
          />
          <h1 className="auri-heading-lg">Begin your journal</h1>
          <p className="auri-text-muted" style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
            Your account gets a unique AURI ID, your private everyday workspace, and Nyri waiting in the clearing.
          </p>
        </header>

        {!configured ? (
          <InlineFeedback tone="info">
            Supabase is not configured in <code>.env</code> yet. Add your project URL and anon key before signing up.
          </InlineFeedback>
        ) : null}

        {serverError ? <InlineFeedback tone="danger">{serverError}</InlineFeedback> : null}

        {confirmationEmail ? (
          <InlineFeedback tone="success">
            Account created. Check <strong>{confirmationEmail}</strong> for your confirmation link before signing in.
          </InlineFeedback>
        ) : (
          <form
            onSubmit={(e) => {
              void form.handleSubmit(handleSubmit)(e);
            }}
            noValidate
            style={{ display: 'grid', gap: 'var(--space-4)' }}
          >
            <TextInput
              label="Name"
              type="text"
              autoComplete="name"
              hint="Optional. How AURI addresses you."
              error={form.formState.errors.displayName?.message}
              {...form.register('displayName')}
            />
            <TextInput
              label="Email"
              type="email"
              autoComplete="email"
              error={form.formState.errors.email?.message}
              {...form.register('email')}
            />
            <TextInput
              label="Password"
              type="password"
              autoComplete="new-password"
              hint="At least 8 characters."
              error={form.formState.errors.password?.message}
              {...form.register('password')}
            />
            <Button type="submit" loading={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Creating account…' : 'Create account'}
            </Button>
          </form>
        )}

        <footer style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          <span>Already have an account?</span>
          <Link to="/auth/sign-in" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
            Sign in
          </Link>
        </footer>
      </main>
    </div>
  );
}
