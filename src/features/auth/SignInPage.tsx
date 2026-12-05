import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { Button, InlineFeedback, TextInput } from '@/shared/components';
import { EyeIcon, EyeOffIcon } from '@/shared/icons';
import { magicLinkSchema, signInSchema } from '@/shared/validation/identity';
import { useAuth } from './authContextDef';

type SignInValues = z.infer<typeof signInSchema>;
type MagicLinkValues = z.infer<typeof magicLinkSchema>;

function safeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) {
    return '/';
  }
  return raw;
}

export function SignInPage() {
  const { user, configured, signInWithPassword, signInWithMagicLink } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'password' | 'magic'>('password');
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [magicSentTo, setMagicSentTo] = useState<string | null>(null);

  const redirectTo = safeRedirectPath(searchParams.get('redirectTo'));

  const passwordForm = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  const magicForm = useForm<MagicLinkValues>({
    resolver: zodResolver(magicLinkSchema),
    defaultValues: { email: '' },
  });

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handlePasswordSubmit = async (values: SignInValues) => {
    setServerError(null);
    const result = await signInWithPassword(values.email, values.password);
    if (result.error) {
      setServerError(result.error);
      return;
    }
    void navigate(redirectTo, { replace: true });
  };

  const handleMagicSubmit = async (values: MagicLinkValues) => {
    setServerError(null);
    setMagicSentTo(null);
    const result = await signInWithMagicLink(values.email, redirectTo);
    if (result.error) {
      setServerError(result.error);
      return;
    }
    setMagicSentTo(values.email);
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
          <h1 className="auri-heading-lg">Welcome back</h1>
          <p className="auri-text-muted" style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
            Sign in to open your companion sanctuary, everyday pages, and saved games.
          </p>
        </header>

        {!configured ? (
          <InlineFeedback tone="info">
            Supabase is not configured in <code>.env</code> yet. Set{' '}
            <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to sign in.
          </InlineFeedback>
        ) : null}

        {serverError ? <InlineFeedback tone="danger">{serverError}</InlineFeedback> : null}
        {magicSentTo ? (
          <InlineFeedback tone="success">
            A sign-in link was sent to <strong>{magicSentTo}</strong>. Open the link on this device to continue.
          </InlineFeedback>
        ) : null}

        <div style={{ display: 'flex', gap: 'var(--space-2)' }} role="tablist" aria-label="Sign-in method">
          <Button
            variant={mode === 'password' ? 'primary' : 'secondary'}
            role="tab"
            aria-selected={mode === 'password'}
            onClick={() => {
              setMode('password');
              setServerError(null);
            }}
            style={{ flex: 1 }}
          >
            Password
          </Button>
          <Button
            variant={mode === 'magic' ? 'primary' : 'secondary'}
            role="tab"
            aria-selected={mode === 'magic'}
            onClick={() => {
              setMode('magic');
              setServerError(null);
            }}
            style={{ flex: 1 }}
          >
            Magic link
          </Button>
        </div>

        {mode === 'password' ? (
          <form
            onSubmit={(e) => {
              void passwordForm.handleSubmit(handlePasswordSubmit)(e);
            }}
            noValidate
            style={{ display: 'grid', gap: 'var(--space-4)' }}
          >
            <TextInput
              label="Email"
              type="email"
              autoComplete="email"
              error={passwordForm.formState.errors.email?.message}
              {...passwordForm.register('email')}
            />

            <div style={{ position: 'relative' }}>
              <TextInput
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                error={passwordForm.formState.errors.password?.message}
                style={{ paddingRight: '44px' }}
                {...passwordForm.register('password')}
              />
              <button
                type="button"
                className="auri-icon-btn"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => {
                  setShowPassword((prev) => !prev);
                }}
                style={{ position: 'absolute', right: '2px', top: '26px', border: 'none', background: 'transparent' }}
              >
                {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            </div>

            <Button type="submit" loading={passwordForm.formState.isSubmitting}>
              {passwordForm.formState.isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              void magicForm.handleSubmit(handleMagicSubmit)(e);
            }}
            noValidate
            style={{ display: 'grid', gap: 'var(--space-4)' }}
          >
            <TextInput
              label="Email"
              type="email"
              autoComplete="email"
              hint="We will email a one-time link to open your account."
              error={magicForm.formState.errors.email?.message}
              {...magicForm.register('email')}
            />

            <Button type="submit" loading={magicForm.formState.isSubmitting}>
              {magicForm.formState.isSubmitting ? 'Sending link…' : 'Send magic link'}
            </Button>
          </form>
        )}

        <footer style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          <span>New to AURI?</span>
          <Link to="/auth/sign-up" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
            Create an account
          </Link>
        </footer>
      </main>
    </div>
  );
}
