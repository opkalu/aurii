import type { SoundscapeId } from '@/integrations/supabase/database.types';

function createAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  const Ctor = typeof AudioContext === 'function' ? AudioContext : win.webkitAudioContext;
  if (!Ctor) return null;
  try {
    return new Ctor();
  } catch {
    return null;
  }
}

function createNoiseBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  // Pink-ish noise using Paul Kellet's filter for warmer natural timbre
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    const sample = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
    b6 = white * 0.115926;
    data[i] = Math.max(-1, Math.min(1, sample));
  }
  return buffer;
}

/** Procedural Web Audio ambient soundscape generator for Focus sessions. */
export class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sources: AudioScheduledSourceNode[] = [];
  private activeId: SoundscapeId = 'none';

  start(soundscape: SoundscapeId, volume = 0.45): boolean {
    this.stop();
    if (soundscape === 'none') {
      this.activeId = 'none';
      return true;
    }

    const ctx = this.ctx ?? createAudioContext();
    if (!ctx) return false;
    this.ctx = ctx;

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }

    const master = ctx.createGain();
    master.gain.value = Math.max(0, Math.min(1, volume)) * 0.45;
    master.connect(ctx.destination);
    this.masterGain = master;
    this.activeId = soundscape;

    const buffer = createNoiseBuffer(ctx, 4);
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();

    if (soundscape === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1350;
      filter.Q.value = 0.65;
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 220;
    } else if (soundscape === 'forest') {
      filter.type = 'bandpass';
      filter.frequency.value = 460;
      filter.Q.value = 1.2;
      lfo.frequency.value = 0.07;
      lfoGain.gain.value = 180;
    } else if (soundscape === 'hearth') {
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      filter.Q.value = 0.8;
      lfo.frequency.value = 0.28;
      lfoGain.gain.value = 95;
    } else {
      // river
      filter.type = 'lowpass';
      filter.frequency.value = 880;
      filter.Q.value = 0.7;
      lfo.frequency.value = 0.16;
      lfoGain.gain.value = 140;
    }

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    noise.connect(filter);
    filter.connect(master);

    noise.start();
    lfo.start();
    this.sources = [noise, lfo];
    return true;
  }

  setVolume(volume: number): void {
    if (!this.masterGain || !this.ctx) return;
    const clamped = Math.max(0, Math.min(1, volume)) * 0.45;
    this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.05);
  }

  getActive(): SoundscapeId {
    return this.activeId;
  }

  stop(): void {
    for (const src of this.sources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already stopped source
      }
    }
    this.sources = [];
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // Ignore disconnect error
      }
      this.masterGain = null;
    }
    this.activeId = 'none';
  }

  dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }
}

/** Plays a soft two-note ceramic bell chime when a Focus session finishes. */
export function playFocusCompleteChime(): void {
  const ctx = createAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25]; // C5 -> E5 warm interval

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const start = now + idx * 0.22;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.14, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 1.25);
  });

  window.setTimeout(() => {
    void ctx.close().catch(() => undefined);
  }, 1800);
}
