import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { Skeleton } from '@/shared/components';
import { useAuth } from './authContextDef';

/** Protects authenticated routes, redirecting to /auth/sign-in and preserving the target location. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="auri-main" aria-busy="true" aria-label="Loading your space">
        <div className="auri-main-inner" style={{ display: 'grid', gap: 'var(--space-4)' }}>
          <Skeleton width="180px" height="36px" />
          <Skeleton width="100%" height="220px" radius="lg" />
          <Skeleton width="70%" height="84px" radius="lg" />
        </div>
      </div>
    );
  }

  if (!user) {
    const redirectTo = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/auth/sign-in?redirectTo=${redirectTo}`} replace />;
  }

  return <>{children}</>;
}
