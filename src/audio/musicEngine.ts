import type { MusicTheme } from '../game/types';
import {
  playBambooFlute,
  playBronzeGong,
  playGuzhengNote,
  playWarDrum,
  playWoodblock,
} from './instruments';

// D Major / B Minor Pentatonic scale frequencies (classic Wuxia tonal center)
const N = {
  D3: 146.83,
  E3: 164.81,
  Fs3: 185.0,
  A3: 220.0,
  B3: 246.94,
  D4: 293.66,
  E4: 329.63,
  Fs4: 369.99,
  A4: 440.0,
  B4: 493.88,
  D5: 587.33,
  E5: 659.25,
  Fs5: 739.99,
  A5: 880.0,
};

// 32-step (eighth-note) handcrafted pentatonic patterns per theme
const PEACEFUL_GUZHENG: (number | null)[] = [
  N.D4, N.A4, N.D5, N.A4, N.E4, N.B4, N.D5, N.B4,
  N.Fs4, N.A4, N.E5, N.D5, N.A3, N.E4, N.A4, null,
  N.B3, N.Fs4, N.B4, N.A4, N.D4, N.A4, N.Fs5, N.E5,
  N.E4, N.B4, N.D5, N.B4, N.D4, N.A4, N.D5, null,
];

const PEACEFUL_FLUTE: (number | null)[] = [
  N.A4, null, null, null, N.B4, null, N.D5, null,
  N.E5, null, null, N.D5, N.B4, null, null, null,
  N.Fs5, null, null, N.E5, N.D5, null, N.B4, null,
  N.A4, null, N.B4, null, N.D5, null, null, null,
];

const WANDERING_GUZHENG: (number | null)[] = [
  N.B3, N.Fs4, N.B4, N.D5, N.A3, N.E4, N.A4, N.B4,
  N.D4, N.A4, N.D5, N.E5, N.Fs4, N.A4, N.B4, N.A4,
  N.E4, N.B4, N.E5, N.D5, N.B3, N.Fs4, N.A4, N.B4,
  N.A3, N.E4, N.A4, N.D5, N.B3, N.Fs4, N.B4, null,
];

const WANDERING_FLUTE: (number | null)[] = [
  null, null, N.D5, null, N.E5, null, N.Fs5, null,
  N.A5, null, N.Fs5, N.E5, N.D5, null, null, null,
  N.E5, null, N.D5, N.B4, N.A4, null, N.B4, N.D5,
  N.E5, null, null, N.D5, N.B4, null, null, null,
];

const BATTLE_GUZHENG: (number | null)[] = [
  N.B3, N.B4, N.D5, N.B4, N.A3, N.A4, N.D5, N.E5,
  N.B3, N.Fs4, N.B4, N.Fs5, N.E5, N.D5, N.B4, N.A4,
  N.D4, N.D5, N.E5, N.Fs5, N.A4, N.E5, N.D5, N.B4,
  N.E4, N.B4, N.E5, N.Fs5, N.A5, N.Fs5, N.E5, N.D5,
];

const BATTLE_FLUTE: (number | null)[] = [
  N.B4, null, N.D5, N.E5, N.Fs5, null, null, N.E5,
  N.D5, null, N.B4, N.A4, N.B4, null, null, null,
  N.Fs5, null, N.A5, null, N.Fs5, N.E5, N.D5, N.E5,
  N.Fs5, null, null, N.E5, N.D5, null, N.B4, null,
];

const THEME_BPM: Record<MusicTheme, number> = {
  peaceful: 76,
  wandering: 108,
  battle: 134,
};

export class WuxiaMusicEngine {
  private ctx: AudioContext | null = null;
  private bus: GainNode | null = null;
  private reverb: AudioNode | null = null;
  private theme: MusicTheme = 'peaceful';
  private timerId: ReturnType<typeof setInterval> | null = null;
  private nextStepTime = 0;
  private stepIndex = 0;
  private running = false;

  attach(ctx: AudioContext, bus: GainNode, reverb: AudioNode | null): void {
    this.ctx = ctx;
    this.bus = bus;
    this.reverb = reverb;
  }

  getTheme(): MusicTheme {
    return this.theme;
  }

  setTheme(theme: MusicTheme): void {
    if (this.theme === theme) return;
    this.theme = theme;
    // Play subtle bronze gong transition when shifting into battle theme
    if (this.ctx && this.bus && this.running && theme === 'battle') {
      playBronzeGong(this.ctx, this.bus, this.reverb, this.ctx.currentTime + 0.03, 138, 0.16, 2.2);
    }
  }

  start(): void {
    if (this.running || !this.ctx || !this.bus) return;
    this.running = true;
    this.nextStepTime = this.ctx.currentTime + 0.08;
    this.timerId = setInterval(() => this.scheduler(), 95);
  }

  stop(): void {
    this.running = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private scheduler(): void {
    if (!this.running || !this.ctx || !this.bus) return;
    if (this.ctx.state !== 'running') return;

    const lookahead = 0.25;
    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      this.scheduleStep(this.stepIndex, this.nextStepTime);
      const bpm = THEME_BPM[this.theme];
      const eighthNoteSec = 60 / bpm / 2;
      this.nextStepTime += eighthNoteSec;
      this.stepIndex = (this.stepIndex + 1) % 32;
    }
  }

  private scheduleStep(step: number, when: number): void {
    if (!this.ctx || !this.bus) return;

    if (this.theme === 'peaceful') {
      const gNote = PEACEFUL_GUZHENG[step];
      if (gNote) {
        const pan = ((step % 4) - 1.5) * 0.22;
        playGuzhengNote(this.ctx, this.bus, this.reverb, gNote, when, 0.2, 2.1, pan);
      }
      // Deep warm bass drone on downbeats
      if (step % 8 === 0) {
        const bass = step === 0 || step === 24 ? N.D3 : step === 8 ? N.A3 : N.B3;
        playGuzhengNote(this.ctx, this.bus, this.reverb, bass, when, 0.18, 2.6, -0.2);
      }
      const fNote = PEACEFUL_FLUTE[step];
      if (fNote) {
        playBambooFlute(this.ctx, this.bus, this.reverb, fNote, when, 1.85, 0.13);
      }
    } else if (this.theme === 'wandering') {
      const gNote = WANDERING_GUZHENG[step];
      if (gNote) {
        const pan = ((step % 4) - 1.5) * 0.25;
        playGuzhengNote(this.ctx, this.bus, this.reverb, gNote, when, 0.22, 1.5, pan);
      }
      if (step % 4 === 0) {
        playWarDrum(this.ctx, this.bus, this.reverb, when, step % 8 === 0 ? 0.17 : 0.11, false);
      }
      if (step % 4 === 2) {
        playWoodblock(this.ctx, this.bus, when, step % 8 === 6 ? 920 : 760, 0.08);
      }
      const fNote = WANDERING_FLUTE[step];
      if (fNote) {
        playBambooFlute(this.ctx, this.bus, this.reverb, fNote, when, 1.2, 0.12);
      }
    } else {
      // Battle (Boss Hoàng Kim / Tống Kim / Hoa Sơn Luận Kiếm)
      const gNote = BATTLE_GUZHENG[step];
      if (gNote) {
        const pan = ((step % 4) - 1.5) * 0.3;
        playGuzhengNote(this.ctx, this.bus, this.reverb, gNote, when, 0.24, 1.15, pan);
      }
      // Driving martial war drums
      if (step % 4 === 0 || step % 8 === 3 || step % 8 === 6) {
        const accent = step % 8 === 0;
        playWarDrum(this.ctx, this.bus, this.reverb, when, accent ? 0.3 : 0.19, accent);
      }
      if (step % 2 === 1) {
        playWoodblock(this.ctx, this.bus, when, 960, 0.065);
      }
      if (step === 0) {
        playBronzeGong(this.ctx, this.bus, this.reverb, when, 142, 0.14, 2.2);
      }
      const fNote = BATTLE_FLUTE[step];
      if (fNote) {
        playBambooFlute(this.ctx, this.bus, this.reverb, fNote, when, 0.95, 0.13);
      }
    }
  }
}
