import { isSupabaseConfigured } from '@/integrations/supabase/client';
import { Link } from 'react-router';

export function ProfilePage() {
  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)', maxWidth: 'var(--measure-reading)' }}>
      <header style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <h1 className="auri-heading-xl">Profile</h1>
        <p className="auri-text-muted" style={{ margin: 0 }}>
          Account identity, AURI ID, settings, and data export arrive in Phase 2.
        </p>
      </header>

      <section className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-3)' }}>
        <h2 className="auri-heading-md">Connection status</h2>
        <p className="auri-text-muted" style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
          {isSupabaseConfigured
            ? 'Supabase environment variables are configured.'
            : 'Supabase environment variables are not yet configured in .env.'}
        </p>
        {import.meta.env.DEV ? (
          <div>
            <Link to="/dev/icons" className="auri-btn auri-btn-secondary">
              Open icon gallery (dev)
            </Link>
          </div>
        ) : null}
      </section>
    </div>
  );
}
