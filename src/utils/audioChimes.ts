import { BuiltInMelodyId } from '../types/invitation';

interface MelodyNote {
  freq: number;
  duration: number;
  delayMs: number;
}

const MELODIES: Record<BuiltInMelodyId, MelodyNote[]> = {
  'music-box': [
    { freq: 523.25, duration: 1.4, delayMs: 520 },
    { freq: 659.25, duration: 1.4, delayMs: 520 },
    { freq: 783.99, duration: 1.5, delayMs: 520 },
    { freq: 987.77, duration: 1.8, delayMs: 780 },
    { freq: 880.0, duration: 1.4, delayMs: 520 },
    { freq: 783.99, duration: 1.4, delayMs: 520 },
    { freq: 659.25, duration: 1.8, delayMs: 880 },
    { freq: 440.0, duration: 1.4, delayMs: 520 },
    { freq: 523.25, duration: 1.4, delayMs: 520 },
    { freq: 659.25, duration: 1.5, delayMs: 520 },
    { freq: 783.99, duration: 1.8, delayMs: 780 },
    { freq: 659.25, duration: 1.4, delayMs: 520 },
    { freq: 587.33, duration: 1.6, delayMs: 650 },
    { freq: 523.25, duration: 2.2, delayMs: 1150 },
  ],
  'warm-celesta': [
    { freq: 392.0, duration: 1.6, delayMs: 620 },  // G4
    { freq: 493.88, duration: 1.6, delayMs: 620 }, // B4
    { freq: 587.33, duration: 1.8, delayMs: 620 }, // D5
    { freq: 739.99, duration: 2.0, delayMs: 900 }, // F#5
    { freq: 659.25, duration: 1.6, delayMs: 620 }, // E5
    { freq: 587.33, duration: 1.6, delayMs: 620 }, // D5
    { freq: 493.88, duration: 2.0, delayMs: 950 }, // B4
    { freq: 440.0, duration: 1.6, delayMs: 620 },  // A4
    { freq: 523.25, duration: 1.6, delayMs: 620 }, // C5
    { freq: 659.25, duration: 1.8, delayMs: 620 }, // E5
    { freq: 587.33, duration: 2.2, delayMs: 1150 }, // D5
  ],
  'dreamy-waltz': [
    { freq: 523.25, duration: 1.1, delayMs: 420 },
    { freq: 659.25, duration: 1.0, delayMs: 420 },
    { freq: 783.99, duration: 1.0, delayMs: 420 },
    { freq: 659.25, duration: 1.1, delayMs: 420 },
    { freq: 587.33, duration: 1.0, delayMs: 420 },
    { freq: 698.46, duration: 1.0, delayMs: 420 },
    { freq: 880.0, duration: 1.4, delayMs: 620 },
    { freq: 783.99, duration: 1.0, delayMs: 420 },
    { freq: 659.25, duration: 1.0, delayMs: 420 },
    { freq: 587.33, duration: 1.0, delayMs: 420 },
    { freq: 523.25, duration: 2.0, delayMs: 950 },
  ],
};

class InvitationAudioController {
  private ctx: AudioContext | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private isPlaying = false;
  private timerId: number | null = null;
  private noteIndex = 0;
  private mode: 'builtin' | 'custom' = 'builtin';
  private melodyId: BuiltInMelodyId = 'music-box';
  private customSrc = '';

  public configure(options: {
    mode: 'builtin' | 'custom';
    melodyId: BuiltInMelodyId;
    customSrc: string;
  }): void {
    const changed =
      this.mode !== options.mode ||
      this.melodyId !== options.melodyId ||
      this.customSrc !== options.customSrc;

    this.mode = options.mode === 'custom' && options.customSrc ? 'custom' : 'builtin';
    this.melodyId = options.melodyId;
    this.customSrc = options.customSrc;

    if (changed && this.isPlaying) {
      this.stop();
      this.start();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playBellNote(freq: number, duration: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.isPlaying || this.mode !== 'builtin') return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const gain1 = ctx.createGain();
    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.exponentialRampToValueAtTime(0.055, now + 0.03);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(0.0001, now);
    gain2.gain.exponentialRampToValueAtTime(0.014, now + 0.015);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.45);

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(ctx.destination);
    gain2.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration * 0.5 + 0.05);
  }

  private scheduleNextNote(): void {
    if (!this.isPlaying || this.mode !== 'builtin') return;
    const notes = MELODIES[this.melodyId] || MELODIES['music-box'];
    const note = notes[this.noteIndex % notes.length];
    this.playBellNote(note.freq, note.duration);
    this.noteIndex = (this.noteIndex + 1) % notes.length;

    this.timerId = window.setTimeout(() => {
      this.scheduleNextNote();
    }, note.delayMs);
  }

  public start(): boolean {
    if (this.isPlaying) return true;

    if (this.mode === 'custom' && this.customSrc) {
      try {
        if (!this.audioEl) {
          this.audioEl = new Audio();
          this.audioEl.loop = true;
        }
        if (this.audioEl.src !== this.customSrc) {
          this.audioEl.src = this.customSrc;
        }
        this.audioEl.volume = 0.6;
        this.audioEl.play().catch(() => {});
        this.isPlaying = true;
        return true;
      } catch {
        // Fallback to built-in melody if custom audio fails
        this.mode = 'builtin';
      }
    }

    const ctx = this.ensureContext();
    if (!ctx) return false;
    this.isPlaying = true;
    this.noteIndex = 0;
    this.scheduleNextNote();
    return true;
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const musicBoxPlayer = new InvitationAudioController();
