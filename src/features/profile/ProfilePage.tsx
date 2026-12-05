import { Link } from 'react-router';
import { useAuth } from '@/features/auth';
import { Button, InlineFeedback, Skeleton } from '@/shared/components';
import { ProfileAccountSection } from './ProfileAccountSection';
import { ProfileIdentitySection } from './ProfileIdentitySection';
import { ProfilePreferencesSection } from './ProfilePreferencesSection';
import { useProfileQuery, useUserSettingsQuery } from './queries';

export function ProfilePage() {
  const { user } = useAuth();
  const profileQuery = useProfileQuery();
  const settingsQuery = useUserSettingsQuery();

  const isLoading = profileQuery.isLoading || settingsQuery.isLoading;
  const error = profileQuery.error ?? settingsQuery.error;

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)', maxWidth: 'var(--measure-reading)' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
        <div>
          <h1 className="auri-heading-xl">Profile &amp; Settings</h1>
          <p className="auri-text-muted" style={{ margin: '4px 0 0' }}>
            Your identity, preferences, and personal data controls.
          </p>
        </div>
        {import.meta.env.DEV ? (
          <Link to="/dev/icons" className="auri-btn auri-btn-secondary">
            Icon gallery
          </Link>
        ) : null}
      </header>

      {isLoading ? (
        <div style={{ display: 'grid', gap: 'var(--space-4)' }} aria-busy="true">
          <Skeleton height="160px" radius="lg" />
          <Skeleton height="120px" radius="lg" />
          <Skeleton height="200px" radius="lg" />
        </div>
      ) : null}

      {error ? (
        <InlineFeedback tone="danger">
          <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <span>Could not load your profile right now. Try refreshing.</span>
            <div>
              <Button
                variant="secondary"
                onClick={() => {
                  void profileQuery.refetch();
                  void settingsQuery.refetch();
                }}
              >
                Retry
              </Button>
            </div>
          </div>
        </InlineFeedback>
      ) : null}

      {profileQuery.data ? <ProfileIdentitySection profile={profileQuery.data} /> : null}
      {settingsQuery.data ? <ProfilePreferencesSection settings={settingsQuery.data} /> : null}
      <ProfileAccountSection email={user?.email} />
    </div>
  );
}
