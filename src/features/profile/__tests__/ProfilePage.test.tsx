import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { ProfilePage } from '../ProfilePage';
import * as AuthFeature from '@/features/auth';
import * as Queries from '../queries';
import { DEFAULT_HOME_LAYOUT } from '@/shared/validation/identity';

function renderProfile() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ProfilePage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(AuthFeature, 'useAuth').mockReturnValue({
      session: null,
      user: { id: 'u1', email: 'robin@auri.test' } as never,
      loading: false,
      configured: true,
      signInWithPassword: vi.fn(),
      signUpWithPassword: vi.fn(),
      signInWithMagicLink: vi.fn(),
      updatePassword: vi.fn().mockResolvedValue({ error: null }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    });

    vi.spyOn(Queries, 'useProfileQuery').mockReturnValue({
      data: {
        id: 'u1',
        auri_id: 'AURI-7K3M-Q9XD',
        username: 'robin',
        display_name: 'Robin',
        avatar_id: 'moss-sprout',
        avatar_url: null,
        visibility: 'private',
        allow_auri_id_lookup: true,
        username_updated_at: null,
        created_at: '',
        updated_at: '',
      },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof Queries.useProfileQuery>);

    vi.spyOn(Queries, 'useUserSettingsQuery').mockReturnValue({
      data: {
        user_id: 'u1',
        timezone: 'UTC',
        week_start: 1,
        sound_enabled: true,
        reduced_motion_override: 'system',
        notifications_enabled: false,
        home_layout: DEFAULT_HOME_LAYOUT,
        created_at: '',
        updated_at: '',
      },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof Queries.useUserSettingsQuery>);
  });

  it('displays immutable AURI ID, 12 preset avatars, and validates reserved usernames', async () => {
    renderProfile();

    expect(screen.getByText('AURI-7K3M-Q9XD')).toBeInTheDocument();
    const avatarGroup = screen.getByRole('group', { name: 'Choose a default avatar' });
    expect(avatarGroup.querySelectorAll('button').length).toBe(12);

    const usernameInput = screen.getByLabelText('Username');
    fireEvent.change(usernameInput, { target: { value: 'admin' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save username' }));

    expect(await screen.findByText('This username is reserved.')).toBeInTheDocument();
  });

  it('requires typing DELETE before enabling account deletion', async () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
    const confirmBtn = await screen.findByRole('button', { name: 'Permanently delete' });
    expect(confirmBtn).toBeDisabled();

    fireEvent.change(screen.getByLabelText('Type DELETE to confirm'), { target: { value: 'DELETE' } });
    await waitFor(() => {
      expect(confirmBtn).toBeEnabled();
    });
  });
});
