import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import type { UserSettingsRow } from '@/integrations/supabase/database.types';
import { Button, InlineFeedback, SelectInput } from '@/shared/components';
import { userSettingsSchema } from '@/shared/validation/identity';
import { useUpdateUserSettingsMutation } from './queries';

type SettingsFormValues = z.infer<typeof userSettingsSchema>;

const COMMON_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Kolkata',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export function ProfilePreferencesSection({ settings }: { settings: UserSettingsRow }) {
  const updateSettings = useUpdateUserSettingsMutation();
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);

  const timezoneOptions = useMemo(() => {
    const set = new Set(COMMON_TIMEZONES);
    if (settings.timezone) set.add(settings.timezone);
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) set.add(detected);
    } catch {
      // Ignore if Intl timezone lookup is unavailable
    }
    return Array.from(set).sort();
  }, [settings.timezone]);

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(userSettingsSchema),
    values: {
      timezone: settings.timezone,
      weekStart: settings.week_start,
      soundEnabled: settings.sound_enabled,
      reducedMotionOverride: settings.reduced_motion_override,
      notificationsEnabled: settings.notifications_enabled,
    },
  });

  const handleSubmit = async (values: SettingsFormValues) => {
    setFeedback(null);
    let nextNotifications = values.notificationsEnabled;
    if (values.notificationsEnabled && typeof Notification !== 'undefined') {
      if (Notification.permission === 'default') {
        const permission = await Notification.requestPermission();
        nextNotifications = permission === 'granted';
      } else if (Notification.permission === 'denied') {
        nextNotifications = false;
      }
    }

    try {
      await updateSettings.mutateAsync({
        timezone: values.timezone,
        week_start: values.weekStart,
        sound_enabled: values.soundEnabled,
        reduced_motion_override: values.reducedMotionOverride,
        notifications_enabled: nextNotifications,
      });
      setFeedback({ tone: 'success', text: 'Preferences saved.' });
    } catch (err) {
      setFeedback({ tone: 'danger', text: err instanceof Error ? err.message : 'Could not save preferences.' });
    }
  };

  return (
    <section className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-4)' }}>
      <h2 className="auri-heading-md">Preferences</h2>
      {feedback ? <InlineFeedback tone={feedback.tone}>{feedback.text}</InlineFeedback> : null}

      <form
        onSubmit={(e) => {
          void form.handleSubmit(handleSubmit)(e);
        }}
        noValidate
        style={{ display: 'grid', gap: 'var(--space-4)' }}
      >
        <SelectInput
          label="Timezone"
          hint="Used when assigning rituals, sleep nights, and daily summaries to your local calendar day."
          error={form.formState.errors.timezone?.message}
          {...form.register('timezone')}
        >
          {timezoneOptions.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </SelectInput>

        <SelectInput
          label="Week starts on"
          error={form.formState.errors.weekStart?.message}
          {...form.register('weekStart', { valueAsNumber: true })}
        >
          <option value={1}>Monday</option>
          <option value={0}>Sunday</option>
          <option value={6}>Saturday</option>
        </SelectInput>

        <SelectInput
          label="Motion"
          error={form.formState.errors.reducedMotionOverride?.message}
          {...form.register('reducedMotionOverride')}
        >
          <option value="system">Follow device setting</option>
          <option value="reduce">Reduce motion</option>
          <option value="allow">Allow standard motion</option>
        </SelectInput>

        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
          <input type="checkbox" {...form.register('soundEnabled')} />
          <span>Enable synthesized UI and game sounds</span>
        </label>

        <label style={{ display: 'grid', gap: '4px', fontSize: 'var(--text-sm)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <input type="checkbox" {...form.register('notificationsEnabled')} />
            <span>Enable reminder notifications</span>
          </span>
          <span className="auri-field__hint" style={{ marginLeft: '22px' }}>
            Browser reminders work while AURI is open or installed and recently active.
          </span>
        </label>

        <div>
          <Button type="submit" loading={updateSettings.isPending}>
            {updateSettings.isPending ? 'Saving…' : 'Save preferences'}
          </Button>
        </div>
      </form>
    </section>
  );
}
