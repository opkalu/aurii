import { useEffect, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import type { JournalEntryRow } from '@/integrations/supabase/database.types';
import {
  Button,
  EmptyState,
  InlineFeedback,
  SelectInput,
  Skeleton,
  TextArea,
  TextInput,
} from '@/shared/components';
import { formatLongDate } from '@/shared/dates/localDate';
import { DeleteIcon, EditIcon } from '@/shared/icons';
import { cn } from '@/shared/lib/cn';
import {
  JOURNAL_MOOD_OPTIONS,
  journalFormSchema,
  parseTagsInput,
  type JournalFormValues,
} from '@/shared/validation/everyday';
import { EverydayHeader } from './components/EverydayChrome';
import {
  useDeleteJournalEntryMutation,
  useEverydayContext,
  useJournalEntriesQuery,
  useSaveJournalEntryMutation,
} from './queries';

interface LocalJournalDraft {
  entryDate: string;
  title: string;
  content: string;
  mood: string;
  tagsText: string;
  savedAt: string;
}

function draftStorageKey(userId: string | null): string {
  return `auri.journal.draft.${userId ?? 'anon'}`;
}

function readLocalDraft(
  userId: string | null,
  todayYmd: string,
): { values: JournalFormValues; restored: boolean } {
  const empty: JournalFormValues = {
    entryDate: todayYmd,
    title: '',
    content: '',
    mood: '',
    tagsText: '',
  };
  if (typeof window === 'undefined') {
    return { values: empty, restored: false };
  }
  try {
    const raw = window.localStorage.getItem(draftStorageKey(userId));
    if (!raw) return { values: empty, restored: false };
    const parsed = JSON.parse(raw) as Partial<LocalJournalDraft>;
    if (parsed.content || parsed.title) {
      return {
        values: {
          entryDate: parsed.entryDate || todayYmd,
          title: parsed.title ?? '',
          content: parsed.content ?? '',
          mood: (parsed.mood as JournalFormValues['mood']) ?? '',
          tagsText: parsed.tagsText ?? '',
        },
        restored: true,
      };
    }
  } catch {
    // Ignore malformed localStorage draft
  }
  return { values: empty, restored: false };
}

export function JournalPage() {
  const { userId, todayYmd } = useEverydayContext();
  const entriesQuery = useJournalEntriesQuery();
  const saveEntry = useSaveJournalEntryMutation();
  const deleteEntry = useDeleteJournalEntryMutation();

  const [initialDraft] = useState(() => readLocalDraft(userId, todayYmd));
  const [editingEntry, setEditingEntry] = useState<JournalEntryRow | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState<string>('all');
  const [draftNotice, setDraftNotice] = useState<string | null>(
    initialDraft.restored ? 'Restored your unsaved local draft.' : null,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const form = useForm<JournalFormValues>({
    resolver: zodResolver(journalFormSchema),
    defaultValues: initialDraft.values,
  });

  // Autosave draft locally while writing a new entry
  const watchedValues = useWatch({ control: form.control });
  useEffect(() => {
    if (editingEntry) return;
    const titleVal = watchedValues.title ?? '';
    const contentVal = watchedValues.content ?? '';
    const hasContent = contentVal.trim().length > 0 || titleVal.trim().length > 0;
    const key = draftStorageKey(userId);
    if (!hasContent) {
      return;
    }
    const timer = window.setTimeout(() => {
      try {
        const draft: LocalJournalDraft = {
          entryDate: watchedValues.entryDate ?? todayYmd,
          title: titleVal,
          content: contentVal,
          mood: watchedValues.mood ?? '',
          tagsText: watchedValues.tagsText ?? '',
          savedAt: new Date().toISOString(),
        };
        window.localStorage.setItem(key, JSON.stringify(draft));
      } catch {
        // Ignore storage quota issues
      }
    }, 350);
    return () => {
      window.clearTimeout(timer);
    };
  }, [editingEntry, todayYmd, userId, watchedValues]);

  const clearLocalDraft = () => {
    try {
      window.localStorage.removeItem(draftStorageKey(userId));
    } catch {
      // Ignore
    }
    setDraftNotice(null);
  };

  const onSubmit = async (values: JournalFormValues) => {
    setErrorMsg(null);
    const moodVal = values.mood && values.mood.length > 0 ? values.mood : null;
    try {
      await saveEntry.mutateAsync({
        id: editingEntry?.id,
        entry_date: values.entryDate,
        title: values.title,
        content: values.content,
        mood: moodVal,
        tags: parseTagsInput(values.tagsText),
      });
      if (!editingEntry) {
        clearLocalDraft();
      }
      setEditingEntry(null);
      form.reset({
        entryDate: todayYmd,
        title: '',
        content: '',
        mood: '',
        tagsText: '',
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save journal entry.');
    }
  };

  const handleEdit = (entry: JournalEntryRow) => {
    setEditingEntry(entry);
    setDraftNotice(null);
    form.reset({
      entryDate: entry.entry_date,
      title: entry.title,
      content: entry.content,
      mood: entry.mood ?? '',
      tagsText: entry.tags.join(', '),
    });
  };

  const handleCancelEdit = () => {
    setEditingEntry(null);
    form.reset({
      entryDate: todayYmd,
      title: '',
      content: '',
      mood: '',
      tagsText: '',
    });
  };

  const entries = useMemo(() => entriesQuery.data ?? [], [entriesQuery.data]);
  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (moodFilter !== 'all' && entry.mood !== moodFilter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.content.toLowerCase().includes(q) ||
        entry.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [entries, moodFilter, searchQuery]);

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <EverydayHeader
        subtool="journal"
        title="Journal"
        subtitle="Private, narrow-measure pages with local draft autosave. Visible only to you."
        heroAlt="An open hand-bound field journal with a pressed leaf, beeswax candle, and brass fountain pen"
      />

      {errorMsg ? <InlineFeedback tone="danger">{errorMsg}</InlineFeedback> : null}
      {draftNotice ? (
        <InlineFeedback tone="info">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 'var(--space-3)' }}>
            <span>{draftNotice}</span>
            <Button
              variant="ghost"
              onClick={() => {
                clearLocalDraft();
                form.reset({ entryDate: todayYmd, title: '', content: '', mood: '', tagsText: '' });
              }}
            >
              Discard draft
            </Button>
          </div>
        </InlineFeedback>
      ) : null}

      <section aria-label="Journal composer" className="auri-surface" style={{ padding: 'var(--space-6)' }}>
        <form
          onSubmit={(e) => {
            void form.handleSubmit(onSubmit)(e);
          }}
          style={{ display: 'grid', gap: 'var(--space-4)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
            <h2 className="auri-heading-md">{editingEntry ? 'Edit entry' : 'New page'}</h2>
            <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
              {editingEntry ? 'Editing saved entry' : 'Drafts autosave locally on this device'}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-4)' }}>
            <TextInput
              label="Date"
              type="date"
              error={form.formState.errors.entryDate?.message}
              {...form.register('entryDate')}
            />
            <SelectInput label="Mood (optional)" {...form.register('mood')}>
              <option value="">No mood tag</option>
              {JOURNAL_MOOD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </SelectInput>
          </div>

          <TextInput
            label="Heading (optional)"
            placeholder="Afternoon light through the oaks"
            error={form.formState.errors.title?.message}
            {...form.register('title')}
          />

          <TextArea
            label="Entry"
            rows={6}
            placeholder="Write freely. Nothing here is shared or logged."
            error={form.formState.errors.content?.message}
            {...form.register('content')}
          />

          <TextInput
            label="Tags (optional)"
            hint="Comma-separated, up to 8 tags (e.g. walk, gratitude)"
            placeholder="walk, quiet"
            {...form.register('tagsText')}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            {editingEntry ? (
              <Button type="button" variant="ghost" onClick={handleCancelEdit}>
                Cancel edit
              </Button>
            ) : null}
            <Button type="submit" loading={form.formState.isSubmitting}>
              {editingEntry ? 'Save changes' : 'Save entry'}
            </Button>
          </div>
        </form>
      </section>

      <section aria-label="Saved journal entries" style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
          <h2 className="auri-heading-md">Past pages</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-3)' }}>
            <TextInput
              label="Search pages"
              placeholder="Search text or tag…"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
              }}
            />
            <div className="auri-field">
              <span className="auri-field__label">Filter by mood</span>
              <div className="auri-chip-group">
                <button
                  type="button"
                  className={cn('auri-chip', moodFilter === 'all' && 'auri-chip--active')}
                  onClick={() => {
                    setMoodFilter('all');
                  }}
                >
                  All
                </button>
                {JOURNAL_MOOD_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={cn('auri-chip', moodFilter === opt.value && 'auri-chip--active')}
                    onClick={() => {
                      setMoodFilter(opt.value);
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {entriesQuery.isLoading ? (
          <Skeleton height="120px" radius="lg" />
        ) : filteredEntries.length === 0 ? (
          <div className="auri-surface" style={{ padding: 'var(--space-6)' }}>
            <EmptyState
              imageSrc="/assets/empty/empty-journal.svg"
              imageAlt="An open blank journal beside a wooden pencil"
              title={entries.length === 0 ? 'No pages written yet' : 'No matching pages'}
              description={
                entries.length === 0
                  ? 'Your field journal starts blank. Write a few honest lines whenever the day settles.'
                  : 'Try clearing the search or mood filter.'
              }
            />
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
            {filteredEntries.map((entry) => (
              <article
                key={entry.id}
                className="auri-surface"
                style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-3)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                  <div style={{ display: 'grid', gap: '4px' }}>
                    <span className="auri-text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                      {formatLongDate(entry.entry_date)}
                    </span>
                    {entry.title ? (
                      <h3 className="auri-heading-md" style={{ fontSize: 'var(--text-lg)' }}>
                        {entry.title}
                      </h3>
                    ) : null}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    {entry.mood ? <span className="auri-badge auri-badge--accent">{entry.mood}</span> : null}
                    <button
                      type="button"
                      className="auri-icon-btn"
                      aria-label="Edit journal entry"
                      onClick={() => {
                        handleEdit(entry);
                      }}
                    >
                      <EditIcon size={16} />
                    </button>
                    <button
                      type="button"
                      className="auri-icon-btn"
                      aria-label="Delete journal entry"
                      onClick={() => {
                        void deleteEntry.mutateAsync(entry.id);
                      }}
                    >
                      <DeleteIcon size={16} />
                    </button>
                  </div>
                </div>

                <p className="auri-journal-prose" style={{ margin: 0 }}>
                  {entry.content}
                </p>

                {entry.tags.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-1)' }}>
                    {entry.tags.map((tag) => (
                      <span key={tag} className="auri-badge">
                        #{tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
