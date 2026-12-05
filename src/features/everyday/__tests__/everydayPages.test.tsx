import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  FocusSessionRow,
  JournalEntryRow,
  RitualCompletionRow,
  RitualRow,
  SleepLogRow,
  TaskRow,
} from '@/integrations/supabase/database.types';
import { FocusPage } from '../FocusPage';
import { JournalPage } from '../JournalPage';
import { PlannerPage } from '../PlannerPage';
import { RitualsPage } from '../RitualsPage';
import { SleepPage } from '../SleepPage';
import { StatisticsPage } from '../StatisticsPage';

const mockToggleRitual = vi.fn().mockResolvedValue(undefined);
const mockCreateFocus = vi.fn().mockResolvedValue({});
const mockToggleTask = vi.fn().mockResolvedValue(undefined);

const mockRituals: RitualRow[] = [
  {
    id: 'r1',
    user_id: 'user-1',
    title: 'Morning herbal tea',
    notes: 'No phone for ten minutes',
    cadence: 'daily',
    days_of_week: [0, 1, 2, 3, 4, 5, 6],
    time_of_day: 'morning',
    archived: false,
    sort_order: 0,
    created_at: '',
    updated_at: '',
  },
];

const mockCompletions: RitualCompletionRow[] = [];
const mockSessions: FocusSessionRow[] = [];
const mockEntries: JournalEntryRow[] = [
  {
    id: 'j1',
    user_id: 'user-1',
    entry_date: '2026-12-05',
    title: 'Rain on the eaves',
    content: 'Took a slow walk under the pines.',
    mood: 'calm',
    tags: ['outdoors'],
    created_at: '',
    updated_at: '',
  },
];
const mockSleepLogs: SleepLogRow[] = [
  {
    id: 's1',
    user_id: 'user-1',
    night_of: '2026-12-05',
    bedtime_at: '2026-12-05T03:00:00.000Z',
    wake_at: '2026-12-05T11:00:00.000Z',
    duration_minutes: 480,
    quality: 4,
    rested_feeling: 'rested',
    notes: '',
    created_at: '',
    updated_at: '',
  },
];
const mockTasks: TaskRow[] = [
  {
    id: 't1',
    user_id: 'user-1',
    title: 'Water rosemary',
    notes: '',
    due_on: '2026-12-05',
    recurrence: 'daily',
    priority: 'high',
    completed: false,
    completed_on: null,
    completed_at: null,
    created_at: '',
    updated_at: '',
  },
];

vi.mock('../queries', () => ({
  useEverydayContext: () => ({
    userId: 'user-1',
    timezone: 'UTC',
    weekStart: 1,
    soundEnabled: true,
    todayYmd: '2026-12-05',
  }),
  useRitualsQuery: () => ({ data: mockRituals, isLoading: false, error: null }),
  useRitualCompletionsQuery: () => ({ data: mockCompletions, isLoading: false, error: null }),
  useCreateRitualMutation: () => ({ mutateAsync: vi.fn() }),
  useUpdateRitualMutation: () => ({ mutateAsync: vi.fn() }),
  useDeleteRitualMutation: () => ({ mutateAsync: vi.fn() }),
  useToggleRitualCompletionMutation: () => ({ mutateAsync: mockToggleRitual }),
  useFocusSessionsQuery: () => ({ data: mockSessions, isLoading: false, error: null }),
  useCreateFocusSessionMutation: () => ({ mutateAsync: mockCreateFocus }),
  useDeleteFocusSessionMutation: () => ({ mutateAsync: vi.fn() }),
  useJournalEntriesQuery: () => ({ data: mockEntries, isLoading: false, error: null }),
  useSaveJournalEntryMutation: () => ({ mutateAsync: vi.fn() }),
  useDeleteJournalEntryMutation: () => ({ mutateAsync: vi.fn() }),
  useSleepLogsQuery: () => ({ data: mockSleepLogs, isLoading: false, error: null }),
  useUpsertSleepLogMutation: () => ({ mutateAsync: vi.fn() }),
  useDeleteSleepLogMutation: () => ({ mutateAsync: vi.fn() }),
  useTasksQuery: () => ({ data: mockTasks, isLoading: false, error: null }),
  useCreateTaskMutation: () => ({ mutateAsync: vi.fn() }),
  useUpdateTaskMutation: () => ({ mutateAsync: vi.fn() }),
  useToggleTaskCompletionMutation: () => ({ mutateAsync: mockToggleTask }),
  useDeleteTaskMutation: () => ({ mutateAsync: vi.fn() }),
}));

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

describe('Phase 3 Everyday sub-tools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders RitualsPage and toggles today completion', () => {
    renderWithRouter(<RitualsPage />);
    expect(screen.getByRole('heading', { name: 'Rituals' })).toBeInTheDocument();
    expect(screen.getByText('Morning herbal tea')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Complete Morning herbal tea today' }));
    expect(mockToggleRitual).toHaveBeenCalledWith({
      ritualId: 'r1',
      completedOn: '2026-12-05',
      currentlyCompleted: false,
    });
  });

  it('runs a timestamp-accurate FocusPage timer countdown', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-05T12:00:00.000Z'));

    renderWithRouter(<FocusPage />);
    expect(screen.getByRole('timer')).toHaveTextContent('25:00');

    fireEvent.click(screen.getByRole('button', { name: 'Start session' }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByRole('timer')).toHaveTextContent('24:55');

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByRole('timer')).toHaveTextContent('24:55');
  });

  it('restores unsaved offline draft on JournalPage and filters entries', () => {
    window.localStorage.setItem(
      'auri.journal.draft.user-1',
      JSON.stringify({
        entryDate: '2026-12-05',
        title: 'Offline note',
        content: 'Draft saved locally before reload.',
        mood: 'quiet',
        tagsText: 'draft',
        savedAt: '2026-12-05T12:00:00.000Z',
      }),
    );

    renderWithRouter(<JournalPage />);
    expect(screen.getByText('Restored your unsaved local draft.')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Offline note')).toBeInTheDocument();
    expect(screen.getByText('Rain on the eaves')).toBeInTheDocument();
  });

  it('renders SleepPage duration summary and chart', () => {
    renderWithRouter(<SleepPage />);
    expect(screen.getByRole('heading', { name: 'Sleep Journal' })).toBeInTheDocument();
    expect(screen.getAllByText('8h').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('img', { name: /Bar chart of sleep duration/i })).toBeInTheDocument();
  });

  it('renders PlannerPage tasks and triggers completion toggle', () => {
    renderWithRouter(<PlannerPage />);
    expect(screen.getByRole('heading', { name: 'Planner' })).toBeInTheDocument();
    expect(screen.getByText('Water rosemary')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Complete Water rosemary' }));
    expect(mockToggleTask).toHaveBeenCalledWith(mockTasks[0]);
  });

  it('renders StatisticsPage with real aggregated metrics', () => {
    renderWithRouter(<StatisticsPage />);
    expect(screen.getByRole('heading', { name: 'Life Statistics' })).toBeInTheDocument();
    expect(screen.getByText('Ritual completions')).toBeInTheDocument();
    expect(screen.getByText('Most noted mood: calm')).toBeInTheDocument();
  });
});
