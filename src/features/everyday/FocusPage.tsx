import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FocusMode, SoundscapeId } from '@/integrations/supabase/database.types';
import { playFocusCompleteChime, SoundscapeEngine } from '@/shared/audio/soundscapes';
import { Button, EmptyState, InlineFeedback, SelectInput, TextInput } from '@/shared/components';
import { formatClockSeconds, formatDurationMinutes } from '@/shared/dates/localDate';
import { DeleteIcon, FocusIcon, SoundOffIcon, SoundOnIcon } from '@/shared/icons';
import { cn } from '@/shared/lib/cn';
import { FOCUS_PRESETS, SOUNDSCAPE_OPTIONS } from '@/shared/validation/everyday';
import { EverydayHeader } from './components/EverydayChrome';
import {
  useCreateFocusSessionMutation,
  useDeleteFocusSessionMutation,
  useEverydayContext,
  useFocusSessionsQuery,
} from './queries';

type TimerStatus = 'idle' | 'running' | 'paused';

export function FocusPage() {
  const { soundEnabled, todayYmd } = useEverydayContext();
  const sessionsQuery = useFocusSessionsQuery();
  const createSession = useCreateFocusSessionMutation();
  const deleteSession = useDeleteFocusSessionMutation();

  const [mode, setMode] = useState<FocusMode>('focus');
  const [plannedMinutes, setPlannedMinutes] = useState(25);
  const [label, setLabel] = useState('');
  const [soundscape, setSoundscape] = useState<SoundscapeId>('none');
  const [volume, setVolume] = useState(0.5);
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [remainingSeconds, setRemainingSeconds] = useState(25 * 60);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const endTimestampRef = useRef<number | null>(null);
  const startedAtIsoRef = useRef<string | null>(null);
  const engineRef = useRef<SoundscapeEngine | null>(null);

  const plannedSeconds = plannedMinutes * 60;

  const ensureEngine = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = new SoundscapeEngine();
    }
    return engineRef.current;
  }, []);

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  const stopAudio = useCallback(() => {
    engineRef.current?.stop();
  }, []);

  const persistSession = useCallback(
    async (actualSeconds: number, completed: boolean) => {
      const endedAt = new Date().toISOString();
      const startedAt = startedAtIsoRef.current ?? new Date(Date.now() - actualSeconds * 1000).toISOString();
      try {
        await createSession.mutateAsync({
          mode,
          label: label.trim(),
          planned_seconds: plannedSeconds,
          actual_seconds: Math.max(0, Math.min(14400, actualSeconds)),
          soundscape,
          completed_on: todayYmd,
          started_at: startedAt,
          ended_at: endedAt,
          completed,
        });
        setSaveNotice(
          completed
            ? `Saved ${formatDurationMinutes(Math.max(1, Math.round(actualSeconds / 60)))} session.`
            : 'Partial session logged.',
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Could not save focus session.');
      }
    },
    [createSession, label, mode, plannedSeconds, soundscape, todayYmd],
  );

  // Timestamp-accurate countdown: recomputes remaining seconds from Date.now()
  useEffect(() => {
    if (status !== 'running') return undefined;

    const tick = () => {
      const target = endTimestampRef.current;
      if (!target) return;
      const diffSec = Math.max(0, Math.ceil((target - Date.now()) / 1000));
      setRemainingSeconds(diffSec);

      if (diffSec <= 0) {
        endTimestampRef.current = null;
        setStatus('idle');
        stopAudio();
        if (soundEnabled) {
          playFocusCompleteChime();
        }
        void persistSession(plannedSeconds, true);
        setRemainingSeconds(plannedSeconds);
      }
    };

    tick();
    const id = window.setInterval(tick, 250);
    return () => {
      window.clearInterval(id);
    };
  }, [status, plannedSeconds, persistSession, soundEnabled, stopAudio]);

  const handleSelectPreset = (nextMode: FocusMode, minutes: number) => {
    if (status !== 'idle') return;
    setMode(nextMode);
    setPlannedMinutes(minutes);
    setRemainingSeconds(minutes * 60);
    setSaveNotice(null);
  };

  const handleStart = () => {
    setErrorMsg(null);
    setSaveNotice(null);
    const baseSeconds = status === 'paused' ? remainingSeconds : plannedSeconds;
    if (status === 'idle') {
      startedAtIsoRef.current = new Date().toISOString();
    }
    endTimestampRef.current = Date.now() + baseSeconds * 1000;
    setRemainingSeconds(baseSeconds);
    setStatus('running');
    if (soundEnabled && soundscape !== 'none') {
      ensureEngine().start(soundscape, volume);
    }
  };

  const handlePause = () => {
    if (status !== 'running') return;
    const target = endTimestampRef.current;
    const left = target ? Math.max(1, Math.ceil((target - Date.now()) / 1000)) : remainingSeconds;
    endTimestampRef.current = null;
    setRemainingSeconds(left);
    setStatus('paused');
    stopAudio();
  };

  const handleReset = () => {
    endTimestampRef.current = null;
    startedAtIsoRef.current = null;
    setStatus('idle');
    setRemainingSeconds(plannedSeconds);
    stopAudio();
  };

  const handleFinishEarly = async () => {
    const elapsed = Math.max(1, plannedSeconds - remainingSeconds);
    endTimestampRef.current = null;
    setStatus('idle');
    setRemainingSeconds(plannedSeconds);
    stopAudio();
    await persistSession(elapsed, false);
    startedAtIsoRef.current = null;
  };

  const handleSoundscapeChange = (next: SoundscapeId) => {
    setSoundscape(next);
    if (status === 'running') {
      if (soundEnabled && next !== 'none') {
        ensureEngine().start(next, volume);
      } else {
        stopAudio();
      }
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    engineRef.current?.setVolume(nextVol);
  };

  const sessions = useMemo(() => sessionsQuery.data ?? [], [sessionsQuery.data]);
  const todayFocusMinutes = useMemo(
    () =>
      Math.round(
        sessions
          .filter((s) => s.completed_on === todayYmd && s.mode !== 'short_break' && s.mode !== 'long_break')
          .reduce((sum, s) => sum + s.actual_seconds, 0) / 60,
      ),
    [sessions, todayYmd],
  );

  const progressRatio = plannedSeconds > 0 ? Math.max(0, Math.min(1, 1 - remainingSeconds / plannedSeconds)) : 0;

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <EverydayHeader
        subtool="focus"
        title="Focus"
        subtitle="Timestamp-accurate study timer with procedural ambient soundscapes."
        heroAlt="A quiet study desk lit by a forest-green brass lamp beside a chronometer timer and stacked linen books"
      />

      {errorMsg ? <InlineFeedback tone="danger">{errorMsg}</InlineFeedback> : null}
      {saveNotice ? <InlineFeedback tone="success">{saveNotice}</InlineFeedback> : null}

      <section
        aria-label="Focus timer"
        className="auri-surface"
        style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-6)' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
          <div className="auri-chip-group" role="group" aria-label="Timer presets">
            {FOCUS_PRESETS.map((preset) => {
              const active = mode === preset.mode && plannedMinutes === preset.minutes;
              return (
                <button
                  key={preset.label}
                  type="button"
                  disabled={status !== 'idle'}
                  className={cn('auri-chip', active && 'auri-chip--active')}
                  onClick={() => {
                    handleSelectPreset(preset.mode, preset.minutes);
                  }}
                >
                  {preset.label} ({preset.minutes}m)
                </button>
              );
            })}
          </div>

          <span className="auri-badge auri-tabular">Today: {todayFocusMinutes} min</span>
        </div>

        <div style={{ display: 'grid', justifyItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-4) 0' }}>
          <div
            role="timer"
            aria-live="off"
            aria-label="Remaining time"
            className="auri-serif auri-tabular"
            style={{ fontSize: 'clamp(3rem, 8vw, 4.5rem)', color: 'var(--text-heading)', lineHeight: 1 }}
          >
            {formatClockSeconds(remainingSeconds)}
          </div>
          <div
            aria-hidden="true"
            style={{
              width: 'min(100%, 360px)',
              height: '8px',
              borderRadius: 'var(--radius-round)',
              backgroundColor: 'var(--surface-sunken)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${String(Math.round(progressRatio * 100))}%`,
                height: '100%',
                backgroundColor: 'var(--accent-primary)',
                transition: 'width 200ms linear',
              }}
            />
          </div>
          <p className="auri-text-muted" style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
            {status === 'running' ? 'Session in progress' : status === 'paused' ? 'Paused' : 'Ready when you are'}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 'var(--space-4)' }}>
          <TextInput
            label="Session intention (optional)"
            placeholder="Draft field notes"
            value={label}
            maxLength={80}
            onChange={(e) => {
              setLabel(e.target.value);
            }}
          />

          <TextInput
            label="Custom minutes"
            type="number"
            min={1}
            max={120}
            disabled={status !== 'idle'}
            value={plannedMinutes}
            onChange={(e) => {
              const val = Math.max(1, Math.min(120, Number(e.target.value) || 25));
              setMode('custom');
              setPlannedMinutes(val);
              setRemainingSeconds(val * 60);
            }}
          />

          <SelectInput
            label="Ambient soundscape"
            value={soundscape}
            onChange={(e) => {
              handleSoundscapeChange(e.target.value as SoundscapeId);
            }}
          >
            {SOUNDSCAPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </SelectInput>

          <div className="auri-field">
            <label htmlFor="focus-volume" className="auri-field__label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {soundEnabled && soundscape !== 'none' ? <SoundOnIcon size={15} /> : <SoundOffIcon size={15} />}
              <span>Soundscape volume</span>
            </label>
            <input
              id="focus-volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              disabled={!soundEnabled || soundscape === 'none'}
              onChange={(e) => {
                handleVolumeChange(Number(e.target.value));
              }}
              style={{ minHeight: '44px', accentColor: 'var(--accent-primary)' }}
            />
          </div>
        </div>

        {!soundEnabled ? (
          <p className="auri-text-muted" style={{ margin: 0, fontSize: 'var(--text-xs)' }}>
            Sound is currently muted in your Profile preferences.
          </p>
        ) : null}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', justifyContent: 'center' }}>
          {status === 'running' ? (
            <Button variant="secondary" onClick={handlePause}>
              Pause
            </Button>
          ) : (
            <Button variant="primary" onClick={handleStart}>
              <FocusIcon size={16} />
              <span>{status === 'paused' ? 'Resume' : 'Start session'}</span>
            </Button>
          )}

          {status !== 'idle' ? (
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  void handleFinishEarly();
                }}
              >
                Finish &amp; log
              </Button>
              <Button variant="ghost" onClick={handleReset}>
                Reset
              </Button>
            </>
          ) : null}
        </div>
      </section>

      <section aria-label="Recent focus sessions" style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <h2 className="auri-heading-md">Recent sessions</h2>
        {sessions.length === 0 ? (
          <div className="auri-surface" style={{ padding: 'var(--space-6)' }}>
            <EmptyState
              imageSrc="/assets/empty/empty-focus.svg"
              imageAlt="A resting pocket timepiece waiting to begin"
              title="No sessions recorded yet"
              description="Completed or logged sessions appear here with their true elapsed duration."
            />
          </div>
        ) : (
          <div className="auri-surface" style={{ padding: 'var(--space-4)' }}>
            <div className="auri-row-list">
              {sessions.slice(0, 12).map((session) => (
                <div key={session.id} className="auri-row-item">
                  <div style={{ display: 'grid', gap: '2px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                      <strong>{session.label || 'Quiet focus'}</strong>
                      <span className="auri-badge">{session.mode.replace('_', ' ')}</span>
                      {!session.completed ? <span className="auri-badge">Partial</span> : null}
                    </div>
                    <span className="auri-text-muted auri-tabular" style={{ fontSize: 'var(--text-xs)' }}>
                      {session.completed_on} · {formatDurationMinutes(Math.max(1, Math.round(session.actual_seconds / 60)))}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="auri-icon-btn"
                    aria-label="Delete focus session"
                    onClick={() => {
                      void deleteSession.mutateAsync(session.id);
                    }}
                  >
                    <DeleteIcon size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
