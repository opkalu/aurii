import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/features/auth';
import * as EverydayFeature from '@/features/everyday';
import { HomePage } from '../HomePage';
import * as ProfileFeature from '@/features/profile';
import { DEFAULT_HOME_LAYOUT } from '@/shared/validation/identity';

const mockMutateAsync = vi.fn();

function renderHome() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe('HomePage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockMutateAsync.mockReset();

    vi.spyOn(ProfileFeature, 'useProfileQuery').mockReturnValue({
      data: {
        id: 'u1',
        auri_id: 'AURI-7K3M-Q9XD',
        username: 'moss_friend',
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
    } as unknown as ReturnType<typeof ProfileFeature.useProfileQuery>);

    vi.spyOn(ProfileFeature, 'useUserSettingsQuery').mockReturnValue({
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
    } as unknown as ReturnType<typeof ProfileFeature.useUserSettingsQuery>);

    vi.spyOn(ProfileFeature, 'useUpdateHomeLayoutMutation').mockReturnValue({
      mutateAsync: mockMutateAsync,
      isPending: false,
    } as unknown as ReturnType<typeof ProfileFeature.useUpdateHomeLayoutMutation>);

    vi.spyOn(EverydayFeature, 'useEverydayTodaySummary').mockReturnValue({
      todayYmd: '2026-12-05',
      scheduledTodayRituals: [],
      todayCompletedRitualIds: new Set<string>(),
      todayFocusMinutes: 0,
      todayTasks: [],
      isLoading: false,
      error: null,
      refetchAll: vi.fn(),
    });

    vi.spyOn(EverydayFeature, 'useToggleRitualCompletionMutation').mockReturnValue({
      mutateAsync: vi.fn(),
    } as unknown as ReturnType<typeof EverydayFeature.useToggleRitualCompletionMutation>);

    vi.spyOn(EverydayFeature, 'useToggleTaskCompletionMutation').mockReturnValue({
      mutateAsync: vi.fn(),
    } as unknown as ReturnType<typeof EverydayFeature.useToggleTaskCompletionMutation>);
  });

  it('renders honest empty states with zero fake data and omits empty memories', () => {
    renderHome();

    expect(screen.getByRole('heading', { name: 'Today, Robin' })).toBeInTheDocument();
    expect(screen.getByText('0 rituals scheduled · 0 minutes of focus')).toBeInTheDocument();
    expect(screen.getByText('No rituals yet')).toBeInTheDocument();
    expect(screen.getByText('Nothing planned for today')).toBeInTheDocument();
    expect(screen.queryByText('Memories')).not.toBeInTheDocument();
  });

  it('allows hiding and reordering Home sections via Customize Home dialog', async () => {
    mockMutateAsync.mockResolvedValue({});
    renderHome();

    fireEvent.click(screen.getByRole('button', { name: 'Customize Home' }));
    const ritualsToggle = await screen.findByLabelText('Rituals');
    fireEvent.click(ritualsToggle);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        ...DEFAULT_HOME_LAYOUT,
        hidden: ['rituals'],
      });
    });
  });
});
