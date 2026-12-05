import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { InlineFeedback, Skeleton } from '@/shared/components';
import { useAuth } from './authContextDef';

export function AuthCallbackPage() {
  const { user, loading } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [timedOut, setTimedOut] = useState(false);

  const rawRedirect = searchParams.get('redirectTo');
  const redirectTo =
    rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : '/';

  useEffect(() => {
    if (!loading && user) {
      void navigate(redirectTo, { replace: true });
    }
  }, [loading, user, navigate, redirectTo]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setTimedOut(true);
    }, 5000);
    return () => {
      window.clearTimeout(id);
    };
  }, []);

  return (
    <div className="auri-auth-shell">
      <main className="auri-surface auri-auth-card">
        <h1 className="auri-heading-md">Completing sign-in</h1>
        {!timedOut ? (
          <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
            <Skeleton height="20px" width="80%" />
            <Skeleton height="20px" width="60%" />
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
            <InlineFeedback tone="info">
              The sign-in link could not be verified automatically or has expired.
            </InlineFeedback>
            <Link to="/auth/sign-in" className="auri-btn auri-btn-primary">
              Return to sign in
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
